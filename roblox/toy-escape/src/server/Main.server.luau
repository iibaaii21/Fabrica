local DataStoreService = game:GetService("DataStoreService")
local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local Config = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Config"))
local World = require(script.Parent:WaitForChild("World"))

Players.RespawnTime = 1.5

local remotes = Instance.new("Folder")
remotes.Name = "Remotes"
remotes.Parent = ReplicatedStorage
local function remote(className: string, name: string)
	local r = Instance.new(className)
	r.Name = name
	r.Parent = remotes
	return r
end
local Notify = remote("RemoteEvent", "Notify") :: RemoteEvent
local StateChanged = remote("RemoteEvent", "StateChanged") :: RemoteEvent
local SetTrail = remote("RemoteEvent", "SetTrail") :: RemoteEvent
local Respawn = remote("RemoteEvent", "Respawn") :: RemoteEvent
local GetState = remote("RemoteFunction", "GetState") :: RemoteFunction

local AdminRemote = remote("RemoteEvent", "Admin") :: RemoteEvent
local pads, winPad = World.init()

local function isAdmin(plr: Player): boolean
	return RunService:IsStudio() or plr.UserId == game.CreatorId or table.find(Config.ADMINS, plr.UserId) ~= nil
end


local store
pcall(function()
	store = DataStoreService:GetDataStore("MidnightToys_v1")
end)

type Data = { stage: number, best: number, wins: number, trail: string }
local data: { [Player]: Data } = {}
local owns: { [Player]: { [string]: boolean } } = {}
local loaded: { [Player]: boolean } = {}

local trailById = {}
for _, t in Config.TRAILS do
	trailById[t.id] = t
end

local function unlocked(plr: Player, t): boolean
	local d = data[plr]
	if not d then
		return false
	end
	if t.stage then
		return d.best >= t.stage or d.wins > 0
	elseif t.wins then
		return d.wins >= t.wins
	elseif t.pass then
		return owns[plr] ~= nil and owns[plr][t.pass] == true
	end
	return true
end

local function state(plr: Player)
	local d = data[plr]
	local list = {}
	for _, t in Config.TRAILS do
		list[t.id] = unlocked(plr, t)
	end
	return {
		stage = d and d.stage or 0,
		wins = d and d.wins or 0,
		trail = d and d.trail or "None",
		unlocked = list,
		owns = owns[plr] or {},
	}
end

local function push(plr: Player)
	StateChanged:FireClient(plr, state(plr))
end

local function save(plr: Player)
	local d = data[plr]
	if not (store and d and loaded[plr]) then
		return
	end
	pcall(function()
		store:SetAsync("u" .. plr.UserId, d)
	end)
end

local function applyCharacter(plr: Player)
	local char = plr.Character
	local d = data[plr]
	if not (char and d) then
		return
	end
	local hrp = char:FindFirstChild("HumanoidRootPart") :: BasePart?
	local hum = char:FindFirstChildOfClass("Humanoid")
	if not (hrp and hum) then
		return
	end

	local vip = owns[plr] and owns[plr].VIP
	hum.WalkSpeed = vip and Config.VIP_SPEED or Config.NORMAL_SPEED

	local head = char:FindFirstChild("Head")
	if head and vip and not head:FindFirstChild("VipTag") then
		local bb = Instance.new("BillboardGui")
		bb.Name = "VipTag"
		bb.Size = UDim2.fromOffset(80, 28)
		bb.StudsOffset = Vector3.new(0, 2.2, 0)
		bb.Parent = head
		local t = Instance.new("TextLabel")
		t.Size = UDim2.fromScale(1, 1)
		t.BackgroundTransparency = 1
		t.Text = "⭐ VIP"
		t.TextScaled = true
		t.Font = Enum.Font.FredokaOne
		t.TextColor3 = Color3.fromRGB(255, 215, 60)
		t.Parent = bb
		local s = Instance.new("UIStroke")
		s.Thickness = 2
		s.Parent = t
	end

	for _, name in { "ObbyTrail", "TrailA0", "TrailA1" } do
		local old = hrp:FindFirstChild(name)
		if old then
			old:Destroy()
		end
	end
	local def = trailById[d.trail]
	if def and #def.colors > 0 and unlocked(plr, def) then
		local a0 = Instance.new("Attachment")
		a0.Name = "TrailA0"
		a0.Position = Vector3.new(0, 0.9, 0)
		a0.Parent = hrp
		local a1 = Instance.new("Attachment")
		a1.Name = "TrailA1"
		a1.Position = Vector3.new(0, -0.9, 0)
		a1.Parent = hrp
		local trail = Instance.new("Trail")
		trail.Name = "ObbyTrail"
		trail.Attachment0 = a0
		trail.Attachment1 = a1
		trail.Lifetime = 0.7
		trail.LightEmission = 0.7
		trail.Transparency = NumberSequence.new(0.1, 1)
		if #def.colors == 1 then
			trail.Color = ColorSequence.new(def.colors[1])
		else
			local kps = {}
			for i, c in def.colors do
				table.insert(kps, ColorSequenceKeypoint.new((i - 1) / (#def.colors - 1), c))
			end
			trail.Color = ColorSequence.new(kps)
		end
		trail.Parent = hrp
	end
end

local function spawnAt(plr: Player)
	local char = plr.Character
	local d = data[plr]
	if not char then
		return
	end
	local s = d and d.stage or 0
	local pad = pads[s] or pads[0]
	local pos = pad.Position + Vector3.new(0, 4, 0)
	local nextPad = pads[s + 1] or winPad
	local dir = nextPad and (nextPad.Position - pad.Position) * Vector3.new(1, 0, 1) or Vector3.zAxis
	if dir.Magnitude < 0.1 then
		dir = Vector3.zAxis
	end
	char:PivotTo(CFrame.lookAt(pos, pos + dir.Unit))
end

local function setStage(plr: Player, s: number)
	local d = data[plr]
	local before = {}
	for _, t in Config.TRAILS do
		before[t.id] = unlocked(plr, t)
	end
	d.stage = s
	d.best = math.max(d.best, s)
	local ls = plr:FindFirstChild("leaderstats")
	if ls then
		(ls:FindFirstChild("Stage") :: IntValue).Value = s
	end
	for _, t in Config.TRAILS do
		if unlocked(plr, t) and not before[t.id] then
			Notify:FireClient(plr, "New trail unlocked: " .. t.id .. "!", "trail")
		end
	end
	push(plr)
end

local function onPlayer(plr: Player)
	plr:SetAttribute("Admin", isAdmin(plr))
	local d: Data = { stage = 0, best = 0, wins = 0, trail = "None" }
	if store then
		local ok, saved = pcall(function()
			return store:GetAsync("u" .. plr.UserId)
		end)
		if ok and type(saved) == "table" then
			d.stage = math.clamp(tonumber(saved.stage) or 0, 0, Config.STAGES)
			d.best = math.clamp(tonumber(saved.best) or d.stage, 0, Config.STAGES)
			d.wins = tonumber(saved.wins) or 0
			d.trail = trailById[saved.trail] and saved.trail or "None"
		end
		loaded[plr] = ok
	end
	data[plr] = d

	local o = {}
	for key, id in Config.PASSES do
		if id > 0 then
			local ok, has = pcall(function()
				return MarketplaceService:UserOwnsGamePassAsync(plr.UserId, id)
			end)
			o[key] = ok and has
		end
	end
	owns[plr] = o

	local ls = Instance.new("Folder")
	ls.Name = "leaderstats"
	local st = Instance.new("IntValue")
	st.Name = "Stage"
	st.Value = d.stage
	st.Parent = ls
	local w = Instance.new("IntValue")
	w.Name = "Wins"
	w.Value = d.wins
	w.Parent = ls
	ls.Parent = plr

	plr.CharacterAdded:Connect(function(char)
		char:WaitForChild("HumanoidRootPart", 10)
		char:WaitForChild("Humanoid", 10)
		task.wait(0.1)
		spawnAt(plr)
		applyCharacter(plr)
	end)
	if plr.Character then
		spawnAt(plr)
		applyCharacter(plr)
	end
	push(plr)
end

Players.PlayerAdded:Connect(onPlayer)
for _, plr in Players:GetPlayers() do
	task.spawn(onPlayer, plr)
end

Players.PlayerRemoving:Connect(function(plr)
	save(plr)
	data[plr] = nil
	owns[plr] = nil
	loaded[plr] = nil
end)

game:BindToClose(function()
	for _, plr in Players:GetPlayers() do
		save(plr)
	end
end)

task.spawn(function()
	while true do
		task.wait(90)
		for _, plr in Players:GetPlayers() do
			save(plr)
		end
	end
end)

-- Falling out of the map sends you back to your checkpoint.
task.spawn(function()
	while true do
		task.wait(0.5)
		for plr in data do
			local char = plr.Character
			local hrp = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
			local hum = char and char:FindFirstChildOfClass("Humanoid")
			if hrp and hum and hum.Health > 0 and hrp.Position.Y < -30 then
				hum.Health = 0
			end
		end
	end
end)

for s, pad in pads do
	if s == 0 then
		continue
	end
	pad.Touched:Connect(function(hit)
		local plr = Players:GetPlayerFromCharacter(hit.Parent)
		local d = plr and data[plr]
		local hum = hit.Parent and hit.Parent:FindFirstChildOfClass("Humanoid")
		if not (plr and d and hum and hum.Health > 0) then
			return
		end
		if s == d.stage + 1 then
			setStage(plr, s)
			local title = pad:GetAttribute("Title")
			Notify:FireClient(plr, title and ("~ " .. title .. " ~") or ("Checkpoint " .. s .. "!"), title and "room" or "stage")
		end
	end)
end

local winning: { [Player]: boolean } = {}
(winPad :: BasePart).Touched:Connect(function(hit)
	local plr = Players:GetPlayerFromCharacter(hit.Parent)
	local d = plr and data[plr]
	if not (plr and d) or d.stage < Config.STAGES or winning[plr] then
		return
	end
	winning[plr] = true
	d.wins += 1
	local ls = plr:FindFirstChild("leaderstats")
	if ls then
		(ls:FindFirstChild("Wins") :: IntValue).Value = d.wins
	end
	Notify:FireClient(plr, "YOU ESCAPED THE HOUSE! 🌙 Escapes: " .. d.wins, "win")
	setStage(plr, 0)
	save(plr)
	task.delay(3, function()
		winning[plr] = nil
		if plr.Parent then
			spawnAt(plr)
		end
	end)
end)

SetTrail.OnServerEvent:Connect(function(plr, id)
	local d = data[plr]
	local def = type(id) == "string" and trailById[id]
	if d and def and unlocked(plr, def) then
		d.trail = id
		applyCharacter(plr)
		push(plr)
	end
end)

local lastRespawn: { [Player]: number } = {}
Respawn.OnServerEvent:Connect(function(plr)
	if os.clock() - (lastRespawn[plr] or 0) < 2 then
		return
	end
	lastRespawn[plr] = os.clock()
	spawnAt(plr)
end)

GetState.OnServerInvoke = function(plr)
	while not data[plr] and plr.Parent do
		task.wait(0.2)
	end
	return state(plr)
end

MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(plr, passId, bought)
	if not bought then
		return
	end
	for key, id in Config.PASSES do
		if id == passId and owns[plr] then
			owns[plr][key] = true
			local info = Config.PASS_INFO[key]
			Notify:FireClient(plr, "Thanks! " .. (info and info.title or key) .. " unlocked", "win")
			if key == "RAINBOW" then
				data[plr].trail = "Rainbow"
			elseif key == "VIP" and data[plr].trail == "None" then
				data[plr].trail = "Gold"
			end
			applyCharacter(plr)
			push(plr)
		end
	end
end)

MarketplaceService.ProcessReceipt = function(info)
	local plr = Players:GetPlayerByUserId(info.PlayerId)
	local d = plr and data[plr]
	if not (plr and d) then
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	if info.ProductId == Config.SKIP_PRODUCT_ID then
		if d.stage < Config.STAGES then
			setStage(plr, d.stage + 1)
		end
		spawnAt(plr)
		save(plr)
		return Enum.ProductPurchaseDecision.PurchaseGranted
	end
	return Enum.ProductPurchaseDecision.NotProcessedYet
end

AdminRemote.OnServerEvent:Connect(function(plr, action, arg)
	local d = data[plr]
	if not (d and isAdmin(plr)) then
		return
	end
	if action == "cp" and type(arg) == "number" then
		local s = math.clamp(d.stage + math.sign(arg), 0, Config.STAGES)
		setStage(plr, s)
		spawnAt(plr)
	elseif action == "end" and plr.Character and winPad then
		plr.Character:PivotTo(winPad.CFrame + Vector3.new(0, 5, -8))
	end
end)
