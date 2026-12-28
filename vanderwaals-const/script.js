// function real_gas_sim(p) {
//     let state, matter, Pressure, Temperature, Volume, border, TemplateUI, TemplateReadout, selected

//     p.setup = function () {
//         state = newStateSimulation('template_sim', numberOfBalls, diameter, wallReboundCoff = 1, maxSize = 400, gravity = 0)
//         p.createCanvas(state.canvasSize, state.canvasSize).parent('template_sim')
//         matter = balls_init(state, intialKE)

//         Pressure = newStatePressure(iterationLimit, freedom)
//         Temperature = newStateTemperature(iterationLimit, freedom, tempChange, bgTempChange)
//         Volume = newStateVolume(iterationLimit, freedom, pistonMass = 10, externalForce = 20)
//         piston = newPiston(40, 10)
//         border = [state.canvasSize, state.canvasSize, 0, 0]

//         VolumeUI = newSlider(Volume, 'volume-range', 'volume-readout', (state.canvasSize / 3) * state.canvasSize, state.canvasSize ** 2, 0.001, ' unit^2')

//         kelvin = 300 / (intialKE / matter.length)
//         TemperatureUI = newSlider(Temperature, 'temperature-range', 'temperature-readout', 0.5 * (intialKE / matter.length), 2 * (intialKE / matter.length), kelvin, ' K')

//         VolumeReadout = newReadout('a-sim-volume-readout', 0.001, ' unit²')

//         PressureReadout = newReadout('pressure-readout', 10 ** 5, ' Pa')

//         kelvin = 300 / (intialKE / matter.length)
//         TemperatureReadout = newReadout('temperature-readout', kelvin, ' K')

//         getUserVisible(state)

//         state.speed = 3
//     }

//     p.mousePressed = function () {
//         for (let i of matter) {
//             if (mouseInteract(i, p.mouseX, p.mouseY, state)) {
//                 selected = i
//                 break
//             }
//         }
//     }
//     p.mouseReleased = function () {
//         if (selected) {
//             selected = null
//         }
//     }

//     p.draw = function () {
//         if (!state.userViewing) return

//         for (let step = 0; step < state.speed; step++) {
//             // for (let i of matter) updatematter(i, matter, state, 0, { attractiveCoff: 0, relativeSlowing: 1, retardation: 1, maxForce: 1 })

//             checkcollision(matter, state)

//             for (let i of matter) {
//                 updateparticle(i, state, Volume, piston, null, null, 1, border)
//             }

//             updateVolume(matter, state, Volume, border, piston)
//             updatePressure(matter, state, Pressure, border, piston)
//             updateTemperature(matter, state, Temperature, border)
//         }

//         p.background(...bgTempChange(matter, Temperature))
//         for (let i of matter) {
//             p.fill("black")
//             p.noStroke()
//             p.circle(i.x, i.y, state.diameter - 0.1)
//         }
//         drawPiston(p, state, border)
//         sync(state, stateReadout)
//     }
// }

function a_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, piston, AttractionUI, AttractionUI_readout, VolumeReadout, selected, attractiveCoff

    p.setup = function () {
        state = newStateSimulation('a_sim', 400, 5, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('a_sim')
        matter = balls_init(state, 250)

        let iterationLimit = 50
        Pressure = newStatePressure(iterationLimit, "variable")
        Temperature = newStateTemperature(iterationLimit, "fixed", 0.1, 20)
        Volume = newStateVolume(iterationLimit, "variable")
        piston = newPiston(10, 0.003 * state.canvasSize)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        VolumeReadout = newReadout('a-sim-volume-readout', 0.001, ' unit²')

        AttractionUI = document.getElementById('a-sim-attraction-range')
        AttractionUI_readout = document.getElementById('a-sim-attraction-range-readout')
        AttractionUI.min = 0
        AttractionUI.max = 1
        AttractionUI.value = 0
        attractiveCoff = AttractionUI.value * 0.07
        AttractionUI.step = 0.001

        AttractionUI_readout.textContent = AttractionUI.value
        AttractionUI.addEventListener('input', () => {
            AttractionUI_readout.textContent = AttractionUI.value
            attractiveCoff = AttractionUI.value * 0.07
        })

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
            for (let i of matter) updatematter(i, matter, state, 0, { attractiveCoff: attractiveCoff, relativeSlowing: 1, retardation: 1, maxForce: 1 })

            checkcollision(matter, state)

            for (let i of matter) {
                updateparticle(i, state, Volume, piston, null, null, 1, border)
            }

            updateVolume(matter, state, Volume, border, piston)
            updatePressure(matter, state, Pressure, border, piston)
            updateTemperature(matter, state, Temperature, border)
        }

        p.background('#a7a7a7')
        for (let i of matter) {
            p.fill("black")
            p.noStroke()
            p.circle(i.x, i.y, state.diameter - 0.1)
        }
        drawPiston(p, state, border)
        sync(Volume, VolumeReadout)
    }
}

function b_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, piston, SizeUI, SizeReadout, diameter, PressureReadout, selected

    p.setup = function () {
        state = newStateSimulation('b_sim', 200, 5, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('b_sim')
        matter = balls_init(state, 200)

        let iterationLimit = 50
        Pressure = newStatePressure(iterationLimit, "variable")
        Temperature = newStateTemperature(iterationLimit, "fixed", 0.1, 20)
        Volume = newStateVolume(iterationLimit, "fixed")
        piston = newPiston(40, 10)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        PressureReadout = newReadout('b-sim-pressure-readout', 10 ** 5, ' Pa')

        SizeUI = document.getElementById('b-sim-size-range')
        SizeReadout = document.getElementById('b-sim-size-range-readout')
        SizeUI.min = 0
        SizeUI.max = 20
        diameter = SizeUI.value
        SizeUI.step = 0.001

        SizeReadout.textContent = SizeUI.value
        SizeUI.addEventListener('input', () => {
            SizeReadout.textContent = SizeUI.value
            diameter = SizeUI.value
        })

        getUserVisible(state)

        state.speed = 3
    }

    p.draw = function () {
        if (!state.userViewing) return

        for (let step = 0; step < state.speed; step++) {
            for (let i of matter) updatematter(i, matter, state, 0, { attractiveCoff: 0, relativeSlowing: 1, retardation: 1, maxForce: 1 })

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
        state.diameter = diameter
        drawPiston(p, state, border)
        sync(Pressure, PressureReadout)
    }
}


// new p5(real_gas_sim);
new p5(a_sim);
new p5(b_sim);