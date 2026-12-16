local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local Config = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Config"))
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local player = Players.LocalPlayer

local FONT = Enum.Font.FredokaOne
local state = remotes:WaitForChild("GetState"):InvokeServer()

local gui = Instance.new("ScreenGui")
gui.Name = "ObbyUI"
gui.ResetOnSpawn = false
gui.IgnoreGuiInset = false
gui.Parent = player:WaitForChild("PlayerGui")

local function corner(p, r)
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0, r or 14)
	c.Parent = p
end
local function stroke(p, t)
	local s = Instance.new("UIStroke")
	s.Thickness = t or 2.5
	s.Color = Color3.new(0, 0, 0)
	s.ApplyStrokeMode = Enum.ApplyStrokeMode.Contextual
	s.Parent = p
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
	b.Size = UDim2.new(1, 0, 0, 52)
	b.BackgroundColor3 = color
	b.Font = FONT
	b.Text = label
	b.TextScaled = true
	b.TextColor3 = Color3.new(1, 1, 1)
	b.AutoButtonColor = true
	corner(b)
	stroke(b)
	local pad = Instance.new("UIPadding")
	pad.PaddingTop = UDim.new(0, 8)
	pad.PaddingBottom = UDim.new(0, 8)
	pad.PaddingLeft = UDim.new(0, 8)
	pad.PaddingRight = UDim.new(0, 8)
	pad.Parent = b
	b.Activated:Connect(onClick)
	b.Parent = parent
	return b
end

-- Top bar: stage and wins
local top = Instance.new("Frame")
top.AnchorPoint = Vector2.new(0.5, 0)
top.Position = UDim2.new(0.5, 0, 0, 6)
top.Size = UDim2.fromOffset(300, 74)
top.BackgroundColor3 = Color3.fromRGB(30, 20, 60)
top.BackgroundTransparency = 0.25
corner(top, 18)
top.Parent = gui
local stageLabel = text(top, { Size = UDim2.new(1, -20, 0.62, 0), Position = UDim2.fromOffset(10, 4) })
local winsLabel = text(top, {
	Size = UDim2.new(1, -20, 0.32, 0),
	Position = UDim2.new(0, 10, 0.64, 0),
	TextColor3 = Color3.fromRGB(255, 215, 60),
})

-- Side buttons
local side = Instance.new("Frame")
side.AnchorPoint = Vector2.new(0, 0.5)
side.Position = UDim2.new(0, 10, 0.5, 0)
side.Size = UDim2.fromOffset(120, 300)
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

local skipBtn = button(side, "⏭ Skip", Color3.fromRGB(255, 120, 40), function()
	if Config.SKIP_PRODUCT_ID > 0 then
		MarketplaceService:PromptProductPurchase(player, Config.SKIP_PRODUCT_ID)
	end
end)
skipBtn.LayoutOrder = 1
local trailsBtn = button(side, "✨ Trails", Color3.fromRGB(140, 80, 255), function()
	togglePanel("trails")
end)
trailsBtn.LayoutOrder = 2
local hasPasses = false
for _, id in Config.PASSES do
	if id > 0 then
		hasPasses = true
	end
end
if hasPasses then
	button(side, "🛒 Shop", Color3.fromRGB(40, 180, 90), function()
		togglePanel("shop")
	end).LayoutOrder = 3
end
button(side, "↩ Reset", Color3.fromRGB(60, 140, 255), function()
	remotes.Respawn:FireServer()
end).LayoutOrder = 4

local function panel(name, title)
	local f = Instance.new("Frame")
	f.AnchorPoint = Vector2.new(0.5, 0.5)
	f.Position = UDim2.fromScale(0.5, 0.52)
	f.Size = UDim2.new(0.9, 0, 0.7, 0)
	f.BackgroundColor3 = Color3.fromRGB(30, 20, 60)
	f.Visible = false
	corner(f, 20)
	stroke(f, 3)
	local c = Instance.new("UISizeConstraint")
	c.MaxSize = Vector2.new(460, 520)
	c.Parent = f
	text(f, { Text = title, Size = UDim2.new(1, -70, 0, 44), Position = UDim2.fromOffset(16, 10) })
	local close = Instance.new("TextButton")
	close.Size = UDim2.fromOffset(44, 44)
	close.Position = UDim2.new(1, -54, 0, 10)
	close.BackgroundColor3 = Color3.fromRGB(230, 60, 70)
	close.Text = "X"
	close.Font = FONT
	close.TextScaled = true
	close.TextColor3 = Color3.new(1, 1, 1)
	corner(close, 10)
	close.Activated:Connect(function()
		f.Visible = false
	end)
	close.Parent = f
	local scroll = Instance.new("ScrollingFrame")
	scroll.Position = UDim2.fromOffset(14, 64)
	scroll.Size = UDim2.new(1, -28, 1, -78)
	scroll.BackgroundTransparency = 1
	scroll.ScrollBarThickness = 6
	scroll.AutomaticCanvasSize = Enum.AutomaticSize.Y
	scroll.CanvasSize = UDim2.new()
	local l = Instance.new("UIListLayout")
	l.Padding = UDim.new(0, 8)
	l.SortOrder = Enum.SortOrder.LayoutOrder
	l.Parent = scroll
	scroll.Parent = f
	f.Parent = gui
	panels[name] = f
	return scroll
end

local trailsList = panel("trails", "Trails")
local function renderTrails()
	for _, ch in trailsList:GetChildren() do
		if ch:IsA("GuiObject") then
			ch:Destroy()
		end
	end
	for i, t in Config.TRAILS do
		local open = state.unlocked[t.id]
		local selected = state.trail == t.id
		local label
		if selected then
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
			elseif t.pass and Config.PASSES[t.pass] > 0 then
				MarketplaceService:PromptGamePassPurchase(player, Config.PASSES[t.pass])
			end
		end)
		b.LayoutOrder = i
	end
end

if hasPasses then
	local shopList = panel("shop", "Shop")
	local i = 0
	for key, id in Config.PASSES do
		if id > 0 then
			i += 1
			local info = Config.PASS_INFO[key]
			local b = button(shopList, info.title .. " — " .. info.text, Color3.fromRGB(40, 160, 90), function()
				MarketplaceService:PromptGamePassPurchase(player, id)
			end)
			b.Size = UDim2.new(1, 0, 0, 70)
			b.LayoutOrder = i
		end
	end
end

-- Toasts
local toast = text(gui, {
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 90),
	Size = UDim2.fromOffset(520, 46),
	Text = "",
	TextTransparency = 1,
})
toast:FindFirstChildOfClass("UIStroke").Transparency = 1
local toastId = 0
local COLORS = {
	stage = Color3.fromRGB(120, 255, 140),
	trail = Color3.fromRGB(200, 150, 255),
	win = Color3.fromRGB(255, 220, 60),
	room = Color3.fromRGB(255, 240, 200),
	death = Color3.fromRGB(255, 110, 90),
}
remotes.Notify.OnClientEvent:Connect(function(msg, kind)
	toastId += 1
	local my = toastId
	toast.Text = msg
	toast.TextColor3 = COLORS[kind] or Color3.new(1, 1, 1)
	toast.TextTransparency = 0
	toast:FindFirstChildOfClass("UIStroke").Transparency = 0
	toast.Size = UDim2.fromOffset(580, 54)
	TweenService:Create(toast, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Size = UDim2.fromOffset(520, 46) }):Play()
	task.delay(2.5, function()
		if my == toastId then
			TweenService:Create(toast, TweenInfo.new(0.4), { TextTransparency = 1 }):Play()
			TweenService:Create(toast:FindFirstChildOfClass("UIStroke"), TweenInfo.new(0.4), { Transparency = 1 }):Play()
		end
	end)
end)

local function render()
	stageLabel.Text = "Checkpoint " .. state.stage .. " / " .. Config.STAGES
	winsLabel.Text = "🌙 Escapes: " .. state.wins
	skipBtn.Visible = Config.SKIP_PRODUCT_ID > 0 and state.stage < Config.STAGES
	renderTrails()
end

remotes.StateChanged.OnClientEvent:Connect(function(s)
	state = s
	render()
end)
render()

-- Intro
local intro = text(gui, {
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.4),
	Size = UDim2.new(0.8, 0, 0, 110),
	Text = "Midnight... the toys wake up!\nEscape the house before morning.\nDon't touch the floor: it's LAVA!",
	TextColor3 = Color3.fromRGB(255, 235, 190),
})
task.delay(6, function()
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
