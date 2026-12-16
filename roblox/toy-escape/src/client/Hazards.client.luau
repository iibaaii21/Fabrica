-- Runs every hazard locally: movers, spinners, stoves, drips, bounces and kills.
-- Timing uses server time so every player sees the same motion.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local player = Players.LocalPlayer
local root = workspace:WaitForChild("World")

local localNotify = ReplicatedStorage:FindFirstChild("LocalNotify")
if not localNotify then
	localNotify = Instance.new("BindableEvent")
	localNotify.Name = "LocalNotify"
	localNotify.Parent = ReplicatedStorage
end

local AXES = { X = Vector3.xAxis, Y = Vector3.yAxis, Z = Vector3.zAxis }
local movers, spinners, toggles = {}, {}, {}
local deadly: { [BasePart]: string } = {}

local function now()
	return workspace:GetServerTimeNow()
end

local function mine(hit: BasePart)
	local char = player.Character
	return char ~= nil and hit:IsDescendantOf(char)
end

local function die(msg: string)
	if player:GetAttribute("Flying") then
		return
	end
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	if hum and hum.Health > 0 then
		hum.Health = 0
		localNotify:Fire(msg, "death")
	end
end

local function hint(part: BasePart, text: string)
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(260, 46)
	bb.StudsOffsetWorldSpace = Vector3.new(0, part.Size.Y / 2 + 5, 0)
	bb.MaxDistance = 70
	bb.LightInfluence = 0
	bb.Adornee = part
	local t = Instance.new("TextLabel")
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundTransparency = 1
	t.Text = text
	t.TextScaled = true
	t.Font = Enum.Font.FredokaOne
	t.TextColor3 = Color3.fromRGB(255, 240, 140)
	t.Parent = bb
	local s = Instance.new("UIStroke")
	s.Thickness = 3
	s.Parent = t
	bb.Parent = part
	task.spawn(function()
		while bb.Parent do
			TweenService:Create(bb, TweenInfo.new(0.8, Enum.EasingStyle.Sine), { StudsOffsetWorldSpace = Vector3.new(0, part.Size.Y / 2 + 6, 0) }):Play()
			task.wait(0.8)
			TweenService:Create(bb, TweenInfo.new(0.8, Enum.EasingStyle.Sine), { StudsOffsetWorldSpace = Vector3.new(0, part.Size.Y / 2 + 5, 0) }):Play()
			task.wait(0.8)
		end
	end)
end

local function setup(d: BasePart)
	local msg = d:GetAttribute("Msg") or "Ouch!"
	local isKill = d:GetAttribute("Kill") == true
	local moving = false

	local axis = d:GetAttribute("MoveAxis")
	if axis then
		moving = true
		table.insert(movers, {
			part = d,
			origin = d.CFrame,
			axis = AXES[axis] or Vector3.xAxis,
			amp = d:GetAttribute("MoveAmp") or 5,
			speed = d:GetAttribute("MoveSpeed") or 1,
			phase = d:GetAttribute("MovePhase") or 0,
		})
	end
	local spin = d:GetAttribute("SpinSpeed")
	if spin then
		moving = true
		table.insert(spinners, { part = d, origin = d.CFrame, speed = spin })
	end
	if d:GetAttribute("Toggle") then
		table.insert(toggles, {
			part = d,
			period = d:GetAttribute("TogglePeriod") or 3,
			on = d:GetAttribute("ToggleOn") or 1.5,
			phase = d:GetAttribute("TogglePhase") or 0,
			msg = msg,
		})
	elseif isKill and moving then
		deadly[d] = msg
	elseif isKill then
		d.Touched:Connect(function(hit)
			if mine(hit) then
				die(msg)
			end
		end)
	end

	local bounce = d:GetAttribute("Bounce")
	if bounce then
		local last = 0
		d.Touched:Connect(function(hit)
			if not mine(hit) or os.clock() - last < 0.4 then
				return
			end
			local char = player.Character
			local hrp = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
			local hum = char and char:FindFirstChildOfClass("Humanoid")
			if hrp and hum and hum.Health > 0 then
				last = os.clock()
				hum:ChangeState(Enum.HumanoidStateType.Jumping)
				local v = hrp.AssemblyLinearVelocity
				hrp.AssemblyLinearVelocity = Vector3.new(v.X, bounce, v.Z)
				local s = d.Size
				d.Size = s * Vector3.new(1.04, 0.85, 1.04)
				task.delay(0.12, function()
					d.Size = s
				end)
			end
		end)
	end

	if d:GetAttribute("Drip") then
		local every = d:GetAttribute("DripEvery") or 1.5
		local toY = d:GetAttribute("DripTo") or 0
		task.spawn(function()
			while true do
				task.wait(every)
				local drop = Instance.new("Part")
				drop.Shape = Enum.PartType.Ball
				drop.Size = Vector3.new(1.6, 1.6, 1.6)
				drop.Color = Color3.fromRGB(110, 190, 255)
				drop.Material = Enum.Material.Neon
				drop.Anchored = true
				drop.CanCollide = false
				drop.Position = d.Position
				drop.Parent = root
				deadly[drop] = "Splash! A drop of water got you!"
				local h = d.Position.Y - toY
				local tw = TweenService:Create(drop, TweenInfo.new(math.sqrt(2 * h / 120), Enum.EasingStyle.Quad, Enum.EasingDirection.In),
					{ Position = Vector3.new(d.Position.X, toY + 0.8, d.Position.Z) })
				tw:Play()
				tw.Completed:Wait()
				deadly[drop] = nil
				drop:Destroy()
			end
		end)
	end

	local h = d:GetAttribute("Hint")
	if h then
		hint(d, h)
	end
end

for _, d in root:GetDescendants() do
	if d:IsA("BasePart") then
		setup(d)
	end
end

RunService.Heartbeat:Connect(function()
	local t = now()
	for _, m in movers do
		local a = t * m.speed + m.phase
		m.part.CFrame = m.origin + m.axis * (math.sin(a) * m.amp)
		m.part.AssemblyLinearVelocity = m.axis * (math.cos(a) * m.amp * m.speed)
	end
	for _, s in spinners do
		s.part.CFrame = s.origin * CFrame.Angles(0, (t * s.speed) % (2 * math.pi), 0)
	end
	for _, g in toggles do
		local on = ((t + g.phase) % g.period) < g.on
		if on ~= g.state then
			g.state = on
			g.part.Material = on and Enum.Material.Neon or Enum.Material.SmoothPlastic
			g.part.Color = on and Color3.fromRGB(255, 70, 20) or Color3.fromRGB(70, 25, 25)
			deadly[g.part] = on and g.msg or nil
		end
	end

	local char = player.Character
	if char then
		local params = OverlapParams.new()
		params.FilterType = Enum.RaycastFilterType.Include
		params.FilterDescendantsInstances = { char }
		for part, msg in deadly do
			if part.Parent and #workspace:GetPartsInPart(part, params) > 0 then
				die(msg)
				break
			end
		end
	end
end)
