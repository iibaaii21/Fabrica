local Config = {}

Config.STAGES = 40
Config.SEED = 2026

-- Paste the IDs from the Creator Dashboard here (0 = hidden in game)
Config.SKIP_PRODUCT_ID = 0
Config.PASSES = {
	VIP = 0,
	RAINBOW = 0,
}

Config.VIP_SPEED = 20
Config.NORMAL_SPEED = 16

Config.TRAILS = {
	{ id = "None", colors = {}, need = "Default" },
	{ id = "White", colors = { Color3.fromRGB(255, 255, 255) }, stage = 5 },
	{ id = "Ocean", colors = { Color3.fromRGB(0, 187, 249), Color3.fromRGB(25, 80, 200) }, stage = 10 },
	{ id = "Lime", colors = { Color3.fromRGB(180, 255, 60), Color3.fromRGB(40, 200, 90) }, stage = 20 },
	{ id = "Fire", colors = { Color3.fromRGB(255, 220, 60), Color3.fromRGB(255, 90, 20), Color3.fromRGB(200, 20, 20) }, stage = 30 },
	{ id = "Galaxy", colors = { Color3.fromRGB(120, 60, 255), Color3.fromRGB(255, 80, 200), Color3.fromRGB(40, 20, 120) }, wins = 1 },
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
		return "Reach stage " .. t.stage
	elseif t.wins then
		return "Finish the obby once"
	elseif t.pass then
		return (Config.PASS_INFO[t.pass] and Config.PASS_INFO[t.pass].title or t.pass) .. " pass"
	end
	return ""
end

return Config
