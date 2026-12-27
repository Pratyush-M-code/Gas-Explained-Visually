function template_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, TemplateUI, TemplateReadout, selected

    p.setup = function () {
        state = newStateSimulation('template_sim', numberOfBalls, diameter, wallReboundCoff = 1, maxSize = 400, gravity = 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('template_sim')
        matter = balls_init(state, intialKE)

        Pressure = newStatePressure(iterationLimit, freedom)
        Temperature = newStateTemperature(iterationLimit, freedom, tempChange, bgTempChange)
        Volume = newStateVolume(iterationLimit, freedom, pistonMass = 10, externalForce = 20)
        piston = newPiston(40, 10)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        VolumeUI = newSlider(Volume, 'volume-range', 'volume-readout', (state.canvasSize / 3) * state.canvasSize, state.canvasSize ** 2, 0.001, ' unit^2')

        kelvin = 300 / (intialKE / matter.length)
        TemperatureUI = newSlider(Temperature, 'temperature-range', 'temperature-readout', 0.5 * (intialKE / matter.length), 2 * (intialKE / matter.length), kelvin, ' K')

        VolumeReadout = newReadout('volume-readout', 0.001, ' unit²')

        PressureReadout = newReadout('pressure-readout', 10 ** 5, ' Pa')

        kelvin = 300 / (intialKE / matter.length)
        TemperatureReadout = newReadout('temperature-readout', kelvin, ' K')

        getUserVisible(state)

        state.speed = 3
    }

    p.mousePressed = function () {
        for (let i of matter) {
            if (mouseInteract(i, p.mouseX, p.mouseY, state)) {
                selected = i
                break
            }
        }
    }
    p.mouseReleased = function () {
        if (selected) {
            selected = null
        }
    }

    p.draw = function () {
        if (!state.userViewing) return

        for (let step = 0; step < state.speed; step++) {
            // for (let i of matter) updatematter(i, matter, state, 0, { attractiveCoff: 0, relativeSlowing: 1, retardation: 1, maxForce: 1 })

            checkcollision(matter, state)

            for (let i of matter) {
                updateparticle(i, state, Volume, piston, null, null, 1, border)
            }

            updateVolume(matter, state, Volume, border, piston)
            updatePressure(matter, state, Pressure, border, piston)
            updateTemperature(matter, state, Temperature, border)
        }

        p.background(...bgTempChange(matter, Temperature))
        for (let i of matter) {
            p.fill("black")
            p.noStroke()
            p.circle(i.x, i.y, state.diameter - 0.1)
        }
        drawPiston(p, state, border)
        sync(state, stateReadout)
    }
}


new p5(template_sim);