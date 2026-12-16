local Config = {}

Config.GAME_NAME = "Midnight Toys"
Config.STAGES = 14

-- Paste the IDs from the Creator Dashboard here (0 = hidden in game)
Config.SKIP_PRODUCT_ID = 0
Config.PASSES = {
	VIP = 0,
	RAINBOW = 0,
}
-- Optional looping music from the Creator Store (0 = none)
Config.MUSIC_ID = 0

-- Prices shown before the real ones load (set the same prices on Roblox)
Config.PRICES = { VIP = 99, RAINBOW = 49, SKIP = 15 }

-- Extra admin UserIds (the game owner and Studio are always admin)
Config.ADMINS = {}

Config.VIP_SPEED = 20
Config.NORMAL_SPEED = 16

Config.TRAILS = {
	{ id = "None", colors = {} },
	{ id = "Stardust", colors = { Color3.fromRGB(255, 255, 255), Color3.fromRGB(180, 200, 255) }, stage = 3 },
	{ id = "Bubbles", colors = { Color3.fromRGB(120, 220, 255), Color3.fromRGB(60, 140, 255) }, stage = 6 },
	{ id = "Toast", colors = { Color3.fromRGB(255, 200, 90), Color3.fromRGB(200, 110, 40) }, stage = 9 },
	{ id = "TV Glow", colors = { Color3.fromRGB(120, 170, 255), Color3.fromRGB(200, 120, 255) }, stage = 12 },
	{ id = "Fireflies", colors = { Color3.fromRGB(220, 255, 120), Color3.fromRGB(90, 200, 60) }, wins = 1 },
	{ id = "Gold", colors = { Color3.fromRGB(255, 230, 120), Color3.fromRGB(230, 170, 30) }, pass = "VIP" },
	{
		id = "Rainbow",
		colors = {
			Color3.fromRGB(255, 60, 60),
			Color3.fromRGB(255, 170, 40),
			Color3.fromRGB(255, 240, 60),
			Color3.fromRGB(60, 220, 90),
			Color3.fromRGB(40, 150, 255),
			Color3.fromRGB(170, 70, 255),
		},
		pass = "RAINBOW",
	},
}

Config.PASS_INFO = {
	VIP = { title = "VIP", text = "Gold trail, VIP tag and +25% speed" },
	RAINBOW = { title = "Rainbow Trail", text = "Leave a rainbow behind you" },
}

function Config.requirementText(t)
	if t.stage then
		return "Reach checkpoint " .. t.stage
	elseif t.wins then
		return "Escape the house once"
	elseif t.pass then
		return (Config.PASS_INFO[t.pass] and Config.PASS_INFO[t.pass].title or t.pass) .. " pass"
	end
	return ""
end

return Config
