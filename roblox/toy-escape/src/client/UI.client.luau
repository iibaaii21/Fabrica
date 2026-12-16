local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")

local Config = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Config"))
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local player = Players.LocalPlayer

local localNotify = ReplicatedStorage:FindFirstChild("LocalNotify")
if not localNotify then
	localNotify = Instance.new("BindableEvent")
	localNotify.Name = "LocalNotify"
	localNotify.Parent = ReplicatedStorage
end

local FONT = Enum.Font.FredokaOne
local GOLD = Color3.fromRGB(255, 196, 40)
local state = remotes:WaitForChild("GetState"):InvokeServer()

local gui = Instance.new("ScreenGui")
gui.Name = "ToyUI"
gui.ResetOnSpawn = false
gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
gui.Parent = player:WaitForChild("PlayerGui")

local function corner(p, r)
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0, r or 14)
	c.Parent = p
end
local function stroke(p, t, col)
	local s = Instance.new("UIStroke")
	s.Thickness = t or 2.5
	s.Color = col or Color3.new(0, 0, 0)
	s.ApplyStrokeMode = Enum.ApplyStrokeMode.Contextual
	s.Parent = p
	return s
end
local function gradient(p, a, b)
	local g = Instance.new("UIGradient")
	g.Color = ColorSequence.new(a, b)
	g.Rotation = 90
	g.Parent = p
end
local function text(parent, props)
	local l = Instance.new("TextLabel")
	l.BackgroundTransparency = 1
	l.Font = FONT
	l.TextScaled = true
	l.TextColor3 = Color3.new(1, 1, 1)
	for k, v in props do
		l[k] = v
	end
	stroke(l)
	l.Parent = parent
	return l
end
local function button(parent, label, color, onClick)
	local b = Instance.new("TextButton")
	b.Size = UDim2.new(1, 0, 0, 54)
	b.BackgroundColor3 = color
	b.Font = FONT
	b.Text = label
	b.TextScaled = true
	b.TextColor3 = Color3.new(1, 1, 1)
	b.AutoButtonColor = true
	corner(b)
	local st = stroke(b, 3)
	st.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	gradient(b, Color3.new(1, 1, 1), Color3.fromRGB(190, 190, 190))
	local pad = Instance.new("UIPadding")
	pad.PaddingTop = UDim.new(0, 8)
	pad.PaddingBottom = UDim.new(0, 8)
	pad.PaddingLeft = UDim.new(0, 10)
	pad.PaddingRight = UDim.new(0, 10)
	pad.Parent = b
	b.Activated:Connect(onClick)
	b.Parent = parent
	return b
end
local function pulse(obj, scale)
	local s = Instance.new("UIScale")
	s.Parent = obj
	task.spawn(function()
		while obj.Parent do
			TweenService:Create(s, TweenInfo.new(0.6, Enum.EasingStyle.Sine), { Scale = scale }):Play()
			task.wait(0.6)
			TweenService:Create(s, TweenInfo.new(0.6, Enum.EasingStyle.Sine), { Scale = 1 }):Play()
			task.wait(0.6)
		end
	end)
	return s
end

-- Prices (real ones from Roblox when the IDs are set)
local price = { VIP = Config.PRICES.VIP, RAINBOW = Config.PRICES.RAINBOW, SKIP = Config.PRICES.SKIP }
task.spawn(function()
	for key, id in Config.PASSES do
		if id > 0 then
			local ok, info = pcall(MarketplaceService.GetProductInfo, MarketplaceService, id, Enum.InfoType.GamePass)
			if ok and info and info.PriceInRobux then
				price[key] = info.PriceInRobux
			end
		end
	end
	if Config.SKIP_PRODUCT_ID > 0 then
		local ok, info = pcall(MarketplaceService.GetProductInfo, MarketplaceService, Config.SKIP_PRODUCT_ID, Enum.InfoType.Product)
		if ok and info and info.PriceInRobux then
			price.SKIP = info.PriceInRobux
		end
	end
end)

local function buySkip()
	if Config.SKIP_PRODUCT_ID > 0 then
		MarketplaceService:PromptProductPurchase(player, Config.SKIP_PRODUCT_ID)
	else
		localNotify:Fire("Shop not set up yet: paste the IDs in Config", "death")
	end
end
local function buyPass(key)
	local id = Config.PASSES[key]
	if id and id > 0 then
		MarketplaceService:PromptGamePassPurchase(player, id)
	else
		localNotify:Fire("Shop not set up yet: paste the IDs in Config", "death")
	end
end

-- Top bar
local top = Instance.new("Frame")
top.AnchorPoint = Vector2.new(0.5, 0)
top.Position = UDim2.new(0.5, 0, 0, 6)
top.Size = UDim2.fromOffset(320, 78)
top.BackgroundColor3 = Color3.fromRGB(35, 25, 70)
top.BackgroundTransparency = 0.15
corner(top, 18)
stroke(top, 3, Color3.fromRGB(120, 90, 255)).ApplyStrokeMode = Enum.ApplyStrokeMode.Border
top.Parent = gui
local stageLabel = text(top, { Size = UDim2.new(1, -20, 0.6, 0), Position = UDim2.fromOffset(10, 4) })
local barBack = Instance.new("Frame")
barBack.Size = UDim2.new(1, -24, 0, 10)
barBack.Position = UDim2.new(0, 12, 0.66, 0)
barBack.BackgroundColor3 = Color3.fromRGB(20, 15, 40)
corner(barBack, 5)
barBack.Parent = top
local bar = Instance.new("Frame")
bar.Size = UDim2.fromScale(0, 1)
bar.BackgroundColor3 = Color3.fromRGB(80, 235, 255)
corner(bar, 5)
bar.Parent = barBack
local winsLabel = text(gui, {
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 88),
	Size = UDim2.fromOffset(220, 26),
	TextColor3 = GOLD,
})

-- Left column
local side = Instance.new("Frame")
side.AnchorPoint = Vector2.new(0, 0.5)
side.Position = UDim2.new(0, 10, 0.5, 0)
side.Size = UDim2.fromOffset(140, 330)
side.BackgroundTransparency = 1
side.Parent = gui
local list = Instance.new("UIListLayout")
list.Padding = UDim.new(0, 10)
list.SortOrder = Enum.SortOrder.LayoutOrder
list.Parent = side

local panels = {}
local function togglePanel(name)
	for n, p in panels do
		p.Visible = (n == name) and not p.Visible
	end
end

local shopBtn = button(side, "🛒 SHOP", GOLD, function()
	togglePanel("shop")
end)
shopBtn.LayoutOrder = 1
shopBtn.Size = UDim2.new(1, 0, 0, 64)
shopBtn.TextColor3 = Color3.fromRGB(60, 30, 0)
pulse(shopBtn, 1.08)
local skipBtn = button(side, "⏭ SKIP", Color3.fromRGB(255, 110, 40), buySkip)
skipBtn.LayoutOrder = 2
button(side, "✨ Trails", Color3.fromRGB(140, 80, 255), function()
	togglePanel("trails")
end).LayoutOrder = 3
button(side, "↩ Reset", Color3.fromRGB(60, 140, 255), function()
	remotes.Respawn:FireServer()
end).LayoutOrder = 4

local function panel(name, title, color)
	local f = Instance.new("Frame")
	f.AnchorPoint = Vector2.new(0.5, 0.5)
	f.Position = UDim2.fromScale(0.5, 0.53)
	f.Size = UDim2.new(0.92, 0, 0.74, 0)
	f.BackgroundColor3 = color
	f.Visible = false
	f.ZIndex = 5
	corner(f, 22)
	stroke(f, 4, Color3.new(1, 1, 1)).ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	gradient(f, Color3.new(1, 1, 1), Color3.fromRGB(150, 150, 170))
	local c = Instance.new("UISizeConstraint")
	c.MaxSize = Vector2.new(560, 560)
	c.Parent = f
	text(f, { Text = title, Size = UDim2.new(1, -80, 0, 50), Position = UDim2.fromOffset(18, 10), ZIndex = 6 })
	local close = Instance.new("TextButton")
	close.Size = UDim2.fromOffset(48, 48)
	close.Position = UDim2.new(1, -60, 0, 10)
	close.BackgroundColor3 = Color3.fromRGB(230, 60, 70)
	close.Text = "X"
	close.Font = FONT
	close.TextScaled = true
	close.TextColor3 = Color3.new(1, 1, 1)
	close.ZIndex = 6
	corner(close, 12)
	close.Activated:Connect(function()
		f.Visible = false
	end)
	close.Parent = f
	local scroll = Instance.new("ScrollingFrame")
	scroll.Position = UDim2.fromOffset(14, 70)
	scroll.Size = UDim2.new(1, -28, 1, -84)
	scroll.BackgroundTransparency = 1
	scroll.ScrollBarThickness = 6
	scroll.AutomaticCanvasSize = Enum.AutomaticSize.Y
	scroll.CanvasSize = UDim2.new()
	scroll.ZIndex = 6
	local l = Instance.new("UIListLayout")
	l.Padding = UDim.new(0, 10)
	l.SortOrder = Enum.SortOrder.LayoutOrder
	l.Parent = scroll
	scroll.Parent = f
	f.Parent = gui
	panels[name] = f
	return scroll
end

-- Shop
local shopList = panel("shop", "✨ TOY SHOP ✨", Color3.fromRGB(70, 40, 150))
local cards = {}
local function card(order, emoji, title, desc, color, key, onBuy)
	local c = Instance.new("Frame")
	c.Size = UDim2.new(1, 0, 0, 104)
	c.BackgroundColor3 = color
	c.LayoutOrder = order
	c.ZIndex = 7
	corner(c, 16)
	stroke(c, 3).ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	gradient(c, Color3.new(1, 1, 1), Color3.fromRGB(170, 170, 170))
	text(c, { Text = emoji, Size = UDim2.fromOffset(80, 80), Position = UDim2.fromOffset(10, 12), ZIndex = 8 })
	text(c, {
		Text = title,
		Size = UDim2.new(1, -230, 0, 38),
		Position = UDim2.fromOffset(96, 10),
		TextXAlignment = Enum.TextXAlignment.Left,
		ZIndex = 8,
	})
	text(c, {
		Text = desc,
		Size = UDim2.new(1, -230, 0, 44),
		Position = UDim2.fromOffset(96, 50),
		TextXAlignment = Enum.TextXAlignment.Left,
		TextWrapped = true,
		TextColor3 = Color3.fromRGB(255, 245, 210),
		ZIndex = 8,
	})
	local buy = Instance.new("TextButton")
	buy.AnchorPoint = Vector2.new(1, 0.5)
	buy.Position = UDim2.new(1, -12, 0.5, 0)
	buy.Size = UDim2.fromOffset(118, 62)
	buy.BackgroundColor3 = Color3.fromRGB(40, 200, 90)
	buy.Font = FONT
	buy.TextScaled = true
	buy.TextColor3 = Color3.new(1, 1, 1)
	buy.ZIndex = 8
	corner(buy, 14)
	stroke(buy, 3).ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	pulse(buy, 1.06)
	buy.Activated:Connect(onBuy)
	buy.Parent = c
	c.Parent = shopList
	cards[key] = buy
end
card(1, "⭐", "VIP", "Gold trail, VIP tag above your head and +25% speed forever!", Color3.fromRGB(230, 160, 20), "VIP", function()
	buyPass("VIP")
end)
card(2, "🌈", "RAINBOW TRAIL", "Leave a sparkling rainbow everywhere you go!", Color3.fromRGB(200, 70, 200), "RAINBOW", function()
	buyPass("RAINBOW")
end)
card(3, "⏭", "SKIP CHECKPOINT", "Too hard? Jump straight to the next checkpoint.", Color3.fromRGB(240, 100, 40), "SKIP", buySkip)

-- Trails
local trailsList = panel("trails", "✨ TRAILS", Color3.fromRGB(50, 40, 110))
local function renderTrails()
	for _, ch in trailsList:GetChildren() do
		if ch:IsA("GuiObject") then
			ch:Destroy()
		end
	end
	for i, t in Config.TRAILS do
		local open = state.unlocked[t.id]
		local label
		if state.trail == t.id then
			label = "✔ " .. t.id
		elseif open then
			label = t.id
		else
			label = "🔒 " .. t.id .. " — " .. Config.requirementText(t)
		end
		local col = (#t.colors > 0 and t.colors[1] or Color3.fromRGB(90, 90, 110))
		if not open then
			col = col:Lerp(Color3.fromRGB(40, 40, 50), 0.6)
		end
		local b = button(trailsList, label, col, function()
			if open then
				remotes.SetTrail:FireServer(t.id)
			elseif t.pass then
				buyPass(t.pass)
			end
		end)
		b.LayoutOrder = i
		b.ZIndex = 7
	end
end

-- "Stuck?" offer: only after several deaths on the same checkpoint, once per checkpoint
local offer = Instance.new("Frame")
offer.AnchorPoint = Vector2.new(0.5, 1)
offer.Position = UDim2.new(0.5, 0, 1, -20)
offer.Size = UDim2.fromOffset(440, 120)
offer.BackgroundColor3 = Color3.fromRGB(240, 100, 40)
offer.Visible = false
offer.ZIndex = 10
corner(offer, 18)
stroke(offer, 4, Color3.new(1, 1, 1)).ApplyStrokeMode = Enum.ApplyStrokeMode.Border
offer.Parent = gui
local offerText = text(offer, { Size = UDim2.new(1, -20, 0, 50), Position = UDim2.fromOffset(10, 6), ZIndex = 11 })
local yes = button(offer, "⏭ SKIP", Color3.fromRGB(40, 200, 90), function()
	offer.Visible = false
	buySkip()
end)
yes.Size = UDim2.new(0.48, 0, 0, 50)
yes.Position = UDim2.new(0, 10, 1, -58)
yes.ZIndex = 11
local no = button(offer, "Keep trying", Color3.fromRGB(90, 90, 110), function()
	offer.Visible = false
end)
no.Size = UDim2.new(0.44, 0, 0, 50)
no.Position = UDim2.new(0.52, 0, 1, -58)
no.ZIndex = 11
local deaths, offered = 0, {}
local function watchDeaths(char)
	local hum = char:WaitForChild("Humanoid")
	hum.Died:Connect(function()
		deaths += 1
		if deaths >= 4 and not offered[state.stage] and state.stage < Config.STAGES then
			offered[state.stage] = true
			offerText.Text = "Stuck here? Skip to the next checkpoint!"
			yes.Text = "⏭ SKIP  R$ " .. price.SKIP
			offer.Visible = true
		end
	end)
end
if player.Character then
	watchDeaths(player.Character)
end
player.CharacterAdded:Connect(watchDeaths)

-- Toasts
local toast = text(gui, {
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 120),
	Size = UDim2.fromOffset(560, 48),
	Text = "",
	TextTransparency = 1,
	ZIndex = 9,
})
local toastStroke = toast:FindFirstChildOfClass("UIStroke")
toastStroke.Transparency = 1
local toastId = 0
local COLORS = {
	stage = Color3.fromRGB(120, 255, 140),
	trail = Color3.fromRGB(200, 150, 255),
	win = GOLD,
	room = Color3.fromRGB(255, 240, 200),
	death = Color3.fromRGB(255, 110, 90),
}
local function showToast(msg, kind)
	toastId += 1
	local my = toastId
	toast.Text = msg
	toast.TextColor3 = COLORS[kind] or Color3.new(1, 1, 1)
	toast.TextTransparency = 0
	toastStroke.Transparency = 0
	toast.Size = UDim2.fromOffset(640, 58)
	TweenService:Create(toast, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Size = UDim2.fromOffset(560, 48) }):Play()
	task.delay(2.5, function()
		if my == toastId then
			TweenService:Create(toast, TweenInfo.new(0.4), { TextTransparency = 1 }):Play()
			TweenService:Create(toastStroke, TweenInfo.new(0.4), { Transparency = 1 }):Play()
		end
	end)
end
remotes.Notify.OnClientEvent:Connect(showToast)
localNotify.Event:Connect(showToast)

local lastStage = state.stage
local function render()
	stageLabel.Text = "Checkpoint " .. state.stage .. " / " .. Config.STAGES
	TweenService:Create(bar, TweenInfo.new(0.4), { Size = UDim2.fromScale(state.stage / Config.STAGES, 1) }):Play()
	winsLabel.Text = "🌙 Escapes: " .. state.wins
	skipBtn.Visible = state.stage < Config.STAGES
	skipBtn.Text = "⏭ SKIP  R$" .. price.SKIP
	for key, b in cards do
		if key ~= "SKIP" and state.owns[key] then
			b.Text = "OWNED ✔"
			b.BackgroundColor3 = Color3.fromRGB(90, 90, 110)
			b.Active = false
		else
			b.Text = "R$ " .. price[key]
		end
	end
	if state.stage ~= lastStage then
		lastStage = state.stage
		deaths = 0
		offer.Visible = false
	end
	renderTrails()
end
remotes.StateChanged.OnClientEvent:Connect(function(s)
	state = s
	render()
end)
render()
task.delay(3, render)

-- Intro
local intro = text(gui, {
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.42),
	Size = UDim2.new(0.8, 0, 0, 120),
	Text = "Midnight... the toys wake up!\nEscape the house. The FLOOR is LAVA!\nJump on everything with GLOWING edges.",
	TextColor3 = Color3.fromRGB(255, 235, 190),
	ZIndex = 9,
})
task.delay(7, function()
	TweenService:Create(intro, TweenInfo.new(1), { TextTransparency = 1 }):Play()
	TweenService:Create(intro:FindFirstChildOfClass("UIStroke"), TweenInfo.new(1), { Transparency = 1 }):Play()
end)

if Config.MUSIC_ID > 0 then
	local music = Instance.new("Sound")
	music.SoundId = "rbxassetid://" .. Config.MUSIC_ID
	music.Looped = true
	music.Volume = 0.35
	music.Parent = game:GetService("SoundService")
	music:Play()
end

-- Admin tools (owner of the game, or anyone while testing in Studio)
local function adminTools()
	local flying = false
	local lv: LinearVelocity?, ao: AlignOrientation?, att: Attachment?
	local controls
	pcall(function()
		controls = require(player:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule")):GetControls()
	end)

	local panelA = Instance.new("Frame")
	panelA.AnchorPoint = Vector2.new(1, 0)
	panelA.Position = UDim2.new(1, -10, 0, 60)
	panelA.Size = UDim2.fromOffset(150, 250)
	panelA.BackgroundTransparency = 1
	panelA.Parent = gui
	local l = Instance.new("UIListLayout")
	l.Padding = UDim.new(0, 8)
	l.Parent = panelA
	text(panelA, { Text = "ADMIN", Size = UDim2.new(1, 0, 0, 26), TextColor3 = Color3.fromRGB(255, 90, 90) })

	local flyBtn
	local function setFly(on)
		local char = player.Character
		local hrp = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		if lv then
			lv:Destroy()
		end
		if ao then
			ao:Destroy()
		end
		if att then
			att:Destroy()
		end
		lv, ao, att = nil, nil, nil
		flying = on and hrp ~= nil and hum ~= nil
		player:SetAttribute("Flying", flying)
		if hum then
			hum.PlatformStand = flying
		end
		if flying and hrp then
			att = Instance.new("Attachment")
			att.Parent = hrp
			local v = Instance.new("LinearVelocity")
			v.Attachment0 = att
			v.MaxForce = math.huge
			v.RelativeTo = Enum.ActuatorRelativeTo.World
			v.VectorVelocity = Vector3.zero
			v.Parent = hrp
			lv = v
			local o = Instance.new("AlignOrientation")
			o.Mode = Enum.OrientationAlignmentMode.OneAttachment
			o.Attachment0 = att
			o.MaxTorque = math.huge
			o.Responsiveness = 60
			o.Parent = hrp
			ao = o
		end
		flyBtn.Text = flying and "✈ Fly: ON (F)" or "✈ Fly: OFF (F)"
	end
	flyBtn = button(panelA, "✈ Fly: OFF (F)", Color3.fromRGB(60, 160, 255), function()
		setFly(not flying)
	end)
	button(panelA, "◀ Prev CP", Color3.fromRGB(110, 110, 130), function()
		remotes.Admin:FireServer("cp", -1)
	end)
	button(panelA, "Next CP ▶", Color3.fromRGB(110, 110, 130), function()
		remotes.Admin:FireServer("cp", 1)
	end)
	button(panelA, "🏁 Go to end", Color3.fromRGB(200, 150, 30), function()
		remotes.Admin:FireServer("end")
	end)

	UserInputService.InputBegan:Connect(function(input, processed)
		if not processed and input.KeyCode == Enum.KeyCode.F then
			setFly(not flying)
		end
	end)
	player.CharacterAdded:Connect(function()
		setFly(false)
	end)
	RunService.RenderStepped:Connect(function()
		if not (flying and lv and ao) then
			return
		end
		local cam = workspace.CurrentCamera
		local move = controls and controls:GetMoveVector() or Vector3.zero
		local dir = cam.CFrame:VectorToWorldSpace(move)
		local up = 0
		if UserInputService:IsKeyDown(Enum.KeyCode.Space) or UserInputService:IsKeyDown(Enum.KeyCode.E) then
			up += 1
		end
		if UserInputService:IsKeyDown(Enum.KeyCode.LeftControl) or UserInputService:IsKeyDown(Enum.KeyCode.Q) then
			up -= 1
		end
		lv.VectorVelocity = dir * 70 + Vector3.new(0, up * 45, 0)
		local look = cam.CFrame.LookVector * Vector3.new(1, 0, 1)
		if look.Magnitude > 0.01 then
			ao.CFrame = CFrame.lookAt(Vector3.zero, look.Unit)
		end
	end)
end

task.spawn(function()
	if player:GetAttribute("Admin") == nil then
		player:GetAttributeChangedSignal("Admin"):Wait()
	end
	if player:GetAttribute("Admin") then
		adminTools()
	end
end)
