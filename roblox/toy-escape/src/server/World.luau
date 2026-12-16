local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local World = {}

local AXES = { X = Vector3.xAxis, Y = Vector3.yAxis, Z = Vector3.zAxis }

local function humanoidOf(hit: BasePart)
	local model = hit.Parent
	return model and model:FindFirstChildOfClass("Humanoid"), model
end

function World.init(onKill: (Humanoid, string) -> ())
	local root = workspace:WaitForChild("World")
	local pads: { [number]: BasePart } = {}
	local win: BasePart? = nil
	local movers, spinners, toggles = {}, {}, {}
	local deadly: { [BasePart]: string } = {}

	local function kill(hum: Humanoid?, msg: string)
		if hum and hum.Health > 0 then
			onKill(hum, msg)
		end
	end

	for _, d in root:GetDescendants() do
		if not d:IsA("BasePart") then
			continue
		end
		local msg = d:GetAttribute("Msg") or "Ouch!"
		local isKill = d:GetAttribute("Kill") == true
		local moving = false

		local cp = d:GetAttribute("Checkpoint")
		if cp then
			pads[cp] = d
		end
		if d:GetAttribute("Win") then
			win = d
		end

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
			moving = true
			table.insert(toggles, {
				part = d,
				period = d:GetAttribute("TogglePeriod") or 3,
				on = d:GetAttribute("ToggleOn") or 1.5,
				phase = d:GetAttribute("TogglePhase") or 0,
				state = nil,
				msg = msg,
			})
		end

		if isKill and moving and not d:GetAttribute("Toggle") then
			deadly[d] = msg
		elseif isKill and not moving then
			d.Touched:Connect(function(hit)
				kill((humanoidOf(hit)), msg)
			end)
		end

		if d:GetAttribute("Slippery") then
			d.CustomPhysicalProperties = PhysicalProperties.new(1, 0, 0, 100, 1)
		end

		local bounce = d:GetAttribute("Bounce")
		if bounce then
			local last: { [Model]: number } = {}
			d.Touched:Connect(function(hit)
				local hum, model = humanoidOf(hit)
				local hrp = model and model:FindFirstChild("HumanoidRootPart") :: BasePart?
				if hum and hrp and hum.Health > 0 and os.clock() - (last[model] or 0) > 0.4 then
					last[model] = os.clock()
					local v = hrp.AssemblyLinearVelocity
					hrp.AssemblyLinearVelocity = Vector3.new(v.X, bounce, v.Z)
					local s = d.Size
					d.Size = s * Vector3.new(1, 0.8, 1)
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
					drop.Size = Vector3.new(1.4, 1.4, 1.4)
					drop.Color = Color3.fromRGB(110, 190, 255)
					drop.Material = Enum.Material.Neon
					drop.Transparency = 0.2
					drop.Anchored = true
					drop.CanCollide = false
					drop.Position = d.Position
					drop.Parent = root
					deadly[drop] = "Splash! A drop of water got you!"
					local h = d.Position.Y - toY
					local tw = TweenService:Create(drop, TweenInfo.new(math.sqrt(2 * h / 120), Enum.EasingStyle.Quad, Enum.EasingDirection.In),
						{ Position = Vector3.new(d.Position.X, toY + 0.7, d.Position.Z) })
					tw:Play()
					tw.Completed:Wait()
					deadly[drop] = nil
					drop:Destroy()
				end
			end)
		end

		if d:GetAttribute("Dust") then
			local e = Instance.new("ParticleEmitter")
			e.Shape = Enum.ParticleEmitterShape.Box
			e.ShapeStyle = Enum.ParticleEmitterShapeStyle.Volume
			e.Rate = 10
			e.Lifetime = NumberRange.new(8, 12)
			e.Speed = NumberRange.new(0.2, 0.8)
			e.SpreadAngle = Vector2.new(180, 180)
			e.Size = NumberSequence.new(0.25)
			e.LightEmission = 0.8
			e.Color = ColorSequence.new(Color3.fromRGB(220, 225, 255))
			e.Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.3, 0.4),
				NumberSequenceKeypoint.new(1, 1),
			})
			e.Parent = d
		end
		if d:GetAttribute("Fireflies") then
			local e = Instance.new("ParticleEmitter")
			e.Shape = Enum.ParticleEmitterShape.Sphere
			e.ShapeStyle = Enum.ParticleEmitterShapeStyle.Volume
			e.Rate = 4
			e.Lifetime = NumberRange.new(4, 7)
			e.Speed = NumberRange.new(0.5, 1.5)
			e.SpreadAngle = Vector2.new(180, 180)
			e.Size = NumberSequence.new(0.45)
			e.LightEmission = 1
			e.Color = ColorSequence.new(Color3.fromRGB(215, 255, 120))
			e.Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.5, 0),
				NumberSequenceKeypoint.new(1, 1),
			})
			e.Parent = d
		end
		if d:GetAttribute("Flicker") then
			local light = d:FindFirstChildWhichIsA("Light")
			task.spawn(function()
				local base = d.Color
				while true do
					task.wait(0.12 + math.random() * 0.25)
					local k = 0.75 + math.random() * 0.4
					d.Color = base:Lerp(Color3.fromRGB(255, 255, 255), math.random() * 0.25)
					if light then
						light.Brightness = 3 * k
					end
				end
			end)
		end
	end

	RunService.Heartbeat:Connect(function()
		local t = os.clock()
		for _, m in movers do
			local a = t * m.speed + m.phase
			m.part.CFrame = m.origin + m.axis * (math.sin(a) * m.amp)
			m.part.AssemblyLinearVelocity = m.axis * (math.cos(a) * m.amp * m.speed)
		end
		for _, s in spinners do
			s.part.CFrame = s.origin * CFrame.Angles(0, t * s.speed, 0)
		end
		for _, g in toggles do
			local on = ((t + g.phase) % g.period) < g.on
			if on ~= g.state then
				g.state = on
				g.part.Material = on and Enum.Material.Neon or Enum.Material.SmoothPlastic
				g.part.Color = on and Color3.fromRGB(255, 70, 20) or Color3.fromRGB(70, 25, 25)
				if on then
					deadly[g.part] = g.msg
				else
					deadly[g.part] = nil
				end
			end
		end
	end)

	local params = OverlapParams.new()
	params.FilterType = Enum.RaycastFilterType.Include
	task.spawn(function()
		while true do
			task.wait(0.1)
			local chars = {}
			for _, plr in Players:GetPlayers() do
				if plr.Character then
					table.insert(chars, plr.Character)
				end
			end
			if #chars > 0 then
				params.FilterDescendantsInstances = chars
				for part, msg in deadly do
					if part.Parent then
						for _, hit in workspace:GetPartsInPart(part, params) do
							kill((humanoidOf(hit)), msg)
						end
					end
				end
			end
		end
	end)

	return pads, win
end

return World
