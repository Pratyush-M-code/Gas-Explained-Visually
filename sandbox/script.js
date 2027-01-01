function sandbox_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, piston, VolumeUI, TemperatureUI, SizeUI, SizeReadout, diameter, AttractionUI, AttractionUI_readout, attractionControl, sizeControl
    p.setup = function () {
        state = newStateSimulation('sandbox_sim', 100, 5, 1, 600, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('sandbox_sim')
        let intialKE = 100
        matter = balls_init(state, intialKE)

        let iterationLimit = 60
        Pressure = newStatePressure(iterationLimit, "variable")
        Temperature = newStateTemperature(iterationLimit, "set", 0.1, 20)
        Volume = newStateVolume(iterationLimit, "set")
        piston = newPiston(40, 10)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        VolumeUI = newSlider(Volume, 'sandbox-volume-sim-range', 'sandbox-volume-sim-range-readout', (state.canvasSize / 3) * state.canvasSize, state.canvasSize ** 2, 0.001, ' unit^2')

        kelvin = 300 / (intialKE / matter.length)
        TemperatureUI = newSlider(Temperature, 'sandbox-temperature-sim-range', 'sandbox-temperature-sim-range-readout', 0.5 * (intialKE / matter.length), 2 * (intialKE / matter.length), kelvin, ' K')

        PressureReadout = newReadout('sandbox-pressure-sim-range', 10 ** 5, ' Pa')

        SizeUI = document.getElementById('sandbox-size-sim-range')
        SizeReadout = document.getElementById('sandbox-size-sim-range-readout')
        SizeUI.min = 0
        SizeUI.max = 20
        SizeUI.value = 5
        diameter = SizeUI.value
        SizeUI.step = 0.001
        SizeReadout.textContent = SizeUI.value

        AttractionUI = document.getElementById('sandbox-attraction-sim-range')
        AttractionUI_readout = document.getElementById('sandbox-attraction-sim-range-readout')
        AttractionUI.min = 0
        AttractionUI.max = 1
        AttractionUI.value = 0
        attractiveCoff = AttractionUI.value * 0.07
        AttractionUI.step = 0.001
        AttractionUI_readout.textContent = AttractionUI.value
        attractionControl = { target: 0 }
        sizeControl = { target: 5 }

        AttractionUI.addEventListener('input', () => {
            AttractionUI_readout.textContent = AttractionUI.value
            attractiveCoff = AttractionUI.value * 0.07
            attractionControl.target = attractiveCoff
        })
        SizeUI.addEventListener('input', () => {
            SizeReadout.textContent = SizeUI.value
            diameter = SizeUI.value
            sizeControl.target = diameter
        })

        getUserVisible(state)
        state.speed = 3
    }

    p.draw = function () {
        if (!state.userViewing) return

        for (let step = 0; step < state.speed; step++) {
            for (let i of matter) updatematter(i, matter, state, 0, { attractiveCoff: attractiveCoff, relativeSlowing: 1, retardation: 1, maxForce: 1 })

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
        state.diameter = diameter
        sync(Pressure, PressureReadout)
    }
}


new p5(sandbox_sim);