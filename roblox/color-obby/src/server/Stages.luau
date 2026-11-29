local CollectionService = game:GetService("CollectionService")
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

local Stages = {}

local PALETTE = {
	Color3.fromRGB(255, 89, 94),
	Color3.fromRGB(255, 146, 76),
	Color3.fromRGB(255, 202, 58),
	Color3.fromRGB(138, 201, 38),
	Color3.fromRGB(25, 130, 196),
	Color3.fromRGB(106, 76, 147),
	Color3.fromRGB(0, 187, 249),
	Color3.fromRGB(241, 91, 181),
}
local KILL_COLOR = Color3.fromRGB(255, 30, 30)
local PAD = 12

local folder: Folder
local movers = {}
local movingKill = {}

local function part(props)
	local p = Instance.new("Part")
	p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Material = Enum.Material.SmoothPlastic
	for k, v in props do
		if k ~= "Parent" then
			(p :: any)[k] = v
		end
	end
	p.Parent = props.Parent or folder
	return p
end

local function kill(props)
	props.Color = KILL_COLOR
	props.Material = Enum.Material.Neon
	local p = part(props)
	CollectionService:AddTag(p, "Kill")
	return p
end

local function label(p: BasePart, text: string, color: Color3)
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(220, 60)
	bb.StudsOffset = Vector3.new(0, 6, 0)
	bb.MaxDistance = 90
	bb.Adornee = p
	bb.Parent = p
	local t = Instance.new("TextLabel")
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundTransparency = 1
	t.Text = text
	t.TextScaled = true
	t.Font = Enum.Font.FredokaOne
	t.TextColor3 = color
	t.Parent = bb
	local s = Instance.new("UIStroke")
	s.Thickness = 3
	s.Color = Color3.new(0, 0, 0)
	s.Parent = t
end

-- Each builder receives the front edge of the previous pad (top surface) and
-- returns the point where the next pad's back edge must start.

local function jumps(s: Vector3, d: number, c: Color3, rng: Random): Vector3
	local p = s
	local size = 5 - 1.5 * d
	for _ = 1, 5 + math.floor(d * 3) do
		local gap = 3 + 2 * d + rng:NextNumber()
		local dy = rng:NextNumber(-1, 1.5)
		local dx = math.clamp(p.X + rng:NextNumber(-2, 2), s.X - 6, s.X + 6) - p.X
		local center = p + Vector3.new(dx, dy - 0.5, gap + size / 2)
		part({ Size = Vector3.new(size, 1, size), Position = center, Color = c })
		p = Vector3.new(center.X, center.Y + 0.5, center.Z + size / 2)
	end
	return Vector3.new(s.X, p.Y, p.Z + 3.5)
end

local function lava(s: Vector3, d: number, c: Color3, rng: Random): Vector3
	local w = 4 - 1.2 * d
	local z = 4
	local side = 1
	for _ = 1, 6 + math.floor(d * 3) do
		part({
			Size = Vector3.new(w, 1, w),
			Position = s + Vector3.new(side * rng:NextNumber(1, 2.5), 0.5, z),
			Color = c,
		})
		side = -side
		z += 5 + d
	end
	local len = z - (5 + d) + w / 2 + 3.5
	kill({ Size = Vector3.new(PAD, 1, len), Position = s + Vector3.new(0, -0.5, len / 2) })
	return s + Vector3.new(0, 0, len)
end

local function sliders(s: Vector3, d: number, c: Color3, rng: Random): Vector3
	local z = 0
	for i = 1, 4 do
		z += 4 + d + 3
		local origin = CFrame.new(s + Vector3.new(0, -0.5, z))
		local p = part({ Size = Vector3.new(6, 1, 6), CFrame = origin, Color = c, Material = Enum.Material.Neon })
		table.insert(movers, {
			kind = "slide",
			part = p,
			origin = origin,
			axis = Vector3.xAxis,
			amp = 7,
			speed = 1 + d * 1.2,
			phase = i * 1.3 + rng:NextNumber(),
		})
		z += 3
	end
	return s + Vector3.new(0, 0, z + 4)
end

local function spinners(s: Vector3, d: number, c: Color3, rng: Random): Vector3
	local len = 40
	part({ Size = Vector3.new(PAD - 2, 1, len), Position = s + Vector3.new(0, -0.5, len / 2), Color = c })
	for i = 1, 2 + math.floor(d * 2) do
		local origin = CFrame.new(s + Vector3.new(0, 1.6, i * len / (3 + math.floor(d * 2))))
		local bar = part({
			Size = Vector3.new(PAD - 1, 1, 1),
			CFrame = origin,
			Color = KILL_COLOR,
			Material = Enum.Material.Neon,
			CanCollide = false,
		})
		table.insert(movingKill, bar)
		table.insert(movers, {
			kind = "spin",
			part = bar,
			origin = origin,
			speed = (1.5 + d * 1.5) * (i % 2 == 0 and -1 or 1),
			phase = rng:NextNumber() * math.pi,
		})
	end
	return s + Vector3.new(0, 0, len)
end

local function vanish(s: Vector3, d: number, c: Color3, rng: Random): Vector3
	local p = s
	for _ = 1, 6 do
		local center = p + Vector3.new(rng:NextNumber(-2.5, 2.5), -0.5, 3 + 2 + d)
		local tile = part({ Size = Vector3.new(4, 1, 4), Position = center, Color = c, Material = Enum.Material.Glass })
		local busy = false
		tile.Touched:Connect(function(hit)
			if busy or not hit.Parent or not hit.Parent:FindFirstChildOfClass("Humanoid") then
				return
			end
			busy = true
			task.delay(0.5 - 0.2 * d, function()
				tile.Transparency = 0.85
				tile.CanCollide = false
				task.delay(2, function()
					tile.Transparency = 0
					tile.CanCollide = true
					busy = false
				end)
			end)
		end)
		p = Vector3.new(center.X, s.Y, center.Z + 2)
	end
	return Vector3.new(s.X, s.Y, p.Z + 3.5)
end

local function climb(s: Vector3, d: number, c: Color3, _rng: Random): Vector3
	local h = 16 + math.floor(d * 10)
	local truss = Instance.new("TrussPart")
	truss.Anchored = true
	truss.Size = Vector3.new(2, h, 2)
	truss.Position = s + Vector3.new(0, h / 2, 3)
	truss.Color = c
	truss.Parent = folder
	part({ Size = Vector3.new(8, 1, 8), Position = s + Vector3.new(0, h - 0.5, 8), Color = c })
	return s + Vector3.new(0, h, 15)
end

local function beams(s: Vector3, d: number, c: Color3, rng: Random): Vector3
	local p = s
	local w = 1.6 - 0.6 * d
	for i = 1, 3 do
		local len = 12 + 4 * d
		local dx = (i % 2 == 0 and 1 or -1) * rng:NextNumber(2, 4)
		local a = p + Vector3.new(0, -0.5, 0)
		local b = Vector3.new(s.X + dx, p.Y - 0.5, p.Z + len)
		part({
			Size = Vector3.new(w, 1, (b - a).Magnitude),
			CFrame = CFrame.lookAt((a + b) / 2, b),
			Color = c,
		})
		part({ Size = Vector3.new(3, 1, 3), Position = b + Vector3.new(0, 0, 1.5), Color = c })
		p = Vector3.new(b.X, p.Y, b.Z + 3)
	end
	return Vector3.new(s.X, p.Y, p.Z + 3)
end

local function conveyor(s: Vector3, d: number, c: Color3, rng: Random): Vector3
	local len = 44
	local belt = part({
		Size = Vector3.new(PAD - 2, 1, len),
		Position = s + Vector3.new(0, -0.5, len / 2),
		Color = c:Lerp(Color3.new(0, 0, 0), 0.35),
		Material = Enum.Material.DiamondPlate,
	})
	belt.AssemblyLinearVelocity = Vector3.new(0, 0, -(7 + 6 * d))
	for i = 1, 3 + math.floor(d * 3) do
		kill({
			Size = Vector3.new(3, 2, 1),
			Position = s + Vector3.new(rng:NextNumber(-3, 3), 1, i * len / (4 + math.floor(d * 3))),
		})
	end
	return s + Vector3.new(0, 0, len)
end

local EASY = { jumps, lava, beams }
local ALL = { jumps, lava, sliders, spinners, vanish, climb, beams, conveyor }

function Stages.build(count: number, seed: number)
	folder = Instance.new("Folder")
	folder.Name = "Obby"
	folder.Parent = workspace

	local rng = Random.new(seed)
	local pads = {}

	local spawn = Instance.new("SpawnLocation")
	spawn.Anchored = true
	spawn.Neutral = true
	spawn.Duration = 0
	spawn.Size = Vector3.new(16, 1, 16)
	spawn.Position = Vector3.new(0, 10, 0)
	spawn.Color = Color3.fromRGB(255, 255, 255)
	spawn.Material = Enum.Material.SmoothPlastic
	spawn.TopSurface = Enum.SurfaceType.Smooth
	spawn.Parent = folder
	label(spawn, "MEGA COLOR OBBY", Color3.fromRGB(255, 230, 80))
	pads[0] = spawn

	local front = Vector3.new(0, 10.5, 8)
	local bag = {}
	for i = 1, count do
		local d = (i - 1) / math.max(1, count - 1)
		local c = PALETTE[(i - 1) % #PALETTE + 1]
		local builder
		if i <= 3 then
			builder = EASY[i]
		else
			if #bag == 0 then
				for _, b in ALL do
					table.insert(bag, b)
				end
			end
			builder = table.remove(bag, rng:NextInteger(1, #bag))
		end
		local back = builder(front, d, c, rng)
		local pad = part({
			Name = "Checkpoint" .. i,
			Size = Vector3.new(PAD, 1, PAD),
			Position = back + Vector3.new(0, -0.5, PAD / 2),
			Color = c,
			Material = Enum.Material.Neon,
		})
		pad:SetAttribute("Stage", i)
		CollectionService:AddTag(pad, "Checkpoint")
		label(pad, i == count and "FINISH!" or ("Stage " .. i), c:Lerp(Color3.new(1, 1, 1), 0.4))
		pads[i] = pad
		front = back + Vector3.new(0, 0, PAD)
	end

	local win = part({
		Name = "WinPad",
		Size = Vector3.new(20, 1, 20),
		Position = front + Vector3.new(0, -0.5, 14),
		Color = Color3.fromRGB(255, 205, 40),
		Material = Enum.Material.Neon,
	})
	part({ Size = Vector3.new(4, 1, 6), Position = front + Vector3.new(0, -0.5, 3), Color = Color3.fromRGB(255, 255, 255) })
	label(win, "🏆 WIN 🏆", Color3.fromRGB(255, 240, 120))

	RunService.Heartbeat:Connect(function()
		local t = os.clock()
		for _, m in movers do
			if m.kind == "slide" then
				local a = t * m.speed + m.phase
				m.part.CFrame = m.origin + m.axis * (math.sin(a) * m.amp)
				m.part.AssemblyLinearVelocity = m.axis * (math.cos(a) * m.amp * m.speed)
			else
				m.part.CFrame = m.origin * CFrame.Angles(0, t * m.speed + m.phase, 0)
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
				for _, bar in movingKill do
					for _, hit in workspace:GetPartsInPart(bar, params) do
						local hum = hit.Parent and hit.Parent:FindFirstChildOfClass("Humanoid")
						if hum and hum.Health > 0 then
							hum.Health = 0
						end
					end
				end
			end
		end
	end)

	return pads, win
end

return Stages
