-- Server side of the world: finds checkpoints and adds shared visual effects.
-- Moving hazards, bounces and deaths run on each client (see client/Hazards),
-- because the player's own computer owns their character's physics.
local World = {}

function World.init()
	local root = workspace:WaitForChild("World")
	local pads: { [number]: BasePart } = {}
	local win: BasePart? = nil

	for _, d in root:GetDescendants() do
		if not d:IsA("BasePart") then
			continue
		end
		local cp = d:GetAttribute("Checkpoint")
		if cp then
			pads[cp] = d
		end
		if d:GetAttribute("Win") then
			win = d
		end
		if d:GetAttribute("Slippery") then
			d.CustomPhysicalProperties = PhysicalProperties.new(1, 0, 0, 100, 1)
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
			local base = d.Color
			task.spawn(function()
				while true do
					task.wait(0.12 + math.random() * 0.25)
					d.Color = base:Lerp(Color3.fromRGB(255, 255, 255), math.random() * 0.25)
					if light then
						light.Brightness = 3 * (0.75 + math.random() * 0.4)
					end
				end
			end)
		end
	end

	return pads, win
end

return World
