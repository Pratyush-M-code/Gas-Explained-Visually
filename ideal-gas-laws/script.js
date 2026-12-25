function avogadro_sim(p) {
    let state, matter, Pressure, Temperature, Volume, piston, border, NumberUI, VolumeReadout, selected

    p.setup = function () {
        state = newStateSimulation('avogadro_sim', 40, 8, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('avogadro_sim')
        matter = balls_init(state, 60)

        let iterationLimit = 45
        Pressure = newStatePressure(iterationLimit, "fixed")
        Pressure.target = 0.008917767973554938
        Temperature = newStateTemperature(iterationLimit, "fixed", 0.1, 20)
        Volume = newStateVolume(iterationLimit, "variable")
        piston = newPiston(40, 40)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        // NumberReadout = newSlider(Temperature, 'temperature-range', 'temperature-readout', 0.5 * (intialKE / matter.length), 2 * (intialKE / matter.length), kelvin, ' K')

        VolumeReadout = newReadout('avogadro-volume-readout', 1, ' unit²')

        getUserVisible(state)

        state.speed = 2
    }

    p.mousePressed = function () {
        if (p.mouseX < 0 || p.mouseX > state.canvasSize || p.mouseY < border[3] || p.mouseY > border[1]) return

        for (const particle of matter) {
            if (mouseInteract(particle, p.mouseX, p.mouseY, state)) return
        }

        const vrms = Math.sqrt(2 * Math.max(Temperature.target || Temperature.latest, 0.5))
        const angle = Math.random() * Math.PI * 2
        const vx = Math.cos(angle) * vrms
        const vy = Math.sin(angle) * vrms

        matter.push({
            x: p.mouseX,
            y: p.mouseY,
            vx,
            vy,
            oldVx: vx,
            oldVy: vy,
            drawn: true
        })
        state.nballs = matter.length
    }

    p.draw = function () {
        if (!state.userViewing) return

        for (let step = 0; step < state.speed; step++) {
            // for (let i of matter) updatematter(i, matter, state, 0, { attractiveCoff: 0, relativeSlowing: 1, retardation: 1, maxForce: 1 })

            checkcollision(matter, state)
            updateVolume(matter, state, Volume, border, piston)

            for (let i of matter) {
                updateparticle(i, state, Volume, piston, null, null, 1, border)
            }

            updatePressure(matter, state, Pressure, border, piston)
            updateTemperature(matter, state, Temperature, border)
        }

        p.background(...bgTempChange(matter, Temperature))
        for (let i of matter) {
            if (i.drawn) {
                p.fill("#B7410E")
                p.noStroke()
                p.circle(i.x, i.y, state.diameter - 0.1)
            } else {
                p.fill("black")
                p.noStroke()
                p.circle(i.x, i.y, state.diameter - 0.1)
            }
        }
        drawPiston(p, state, border)
        sync(Volume, VolumeReadout)
    }
}

// function template_sim(p) {
//     let state, matter, Pressure, Temperature, Volume, border, TemplateUI, TemplateReadout, selected

//     p.setup = function () {
//         state = newStateSimulation('template_sim', numberOfBalls, diameter, wallReboundCoff = 1, maxSize = 400, gravity = 0)
//         p.createCanvas(state.canvasSize, state.canvasSize).parent('template_sim')
//         matter = balls_init(state, intialKE)

//         Pressure = newStatePressure(iterationLimit, freedom)
//         Temperature = newStateTemperature(iterationLimit, freedom, tempChange, bgTempChange)
//         Volume = newStateVolume(iterationLimit, freedom, pistonMass = 10, externalForce = 20)
//         border = [state.canvasSize, state.canvasSize, 0, 0]

//         VolumeUI = newSlider(Volume, 'volume-range', 'volume-readout', (state.canvasSize / 3) * state.canvasSize, state.canvasSize ** 2, 1, ' unit^2')

//         kelvin = 300 / (intialKE / matter.length)
//         TemperatureUI = newSlider(Temperature, 'temperature-range', 'temperature-readout', 0.5 * (intialKE / matter.length), 2 * (intialKE / matter.length), kelvin, ' K')

//         VolumeReadout = newReadout('volume-readout', 1, ' unit²')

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
//             updateVolume(matter, state, Volume, border)

//             for (let i of matter) {
//                 updateparticle(i, state, Volume, null, null, 1, border)
//             }

//             updatePressure(matter, state, Pressure, border)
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

function ideal_sim(p) {
    let state, matter, Pressure, Temperature, Volume, piston, border, VolumeUI, TemperatureUI, PressureReadout, selected

    p.setup = function () {
        state = newStateSimulation('ideal_sim', 200, 3, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('ideal_sim')
        let intialKE = 50
        matter = balls_init(state, intialKE)

        let iterationLimit = 60
        Pressure = newStatePressure(iterationLimit, "variable")
        Temperature = newStateTemperature(iterationLimit, "set", 0.1, 20)
        Volume = newStateVolume(iterationLimit, "set")
        piston = newPiston(10, 0)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        VolumeUI = newSlider(Volume, 'ideal-volume-range', 'ideal-volume-range-readout', (state.canvasSize / 3) * state.canvasSize, state.canvasSize ** 2, 1, ' unit^2')
        kelvin = 300 / (intialKE / matter.length)
        TemperatureUI = newSlider(Temperature, 'ideal-temperature-range', 'ideal-temperature-range-readout', 0.5 * (intialKE / matter.length), 2 * (intialKE / matter.length), kelvin, ' K')

        PressureReadout = newReadout('ideal-pressure-readout', 10 ** 5, ' Pa')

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
            updateVolume(matter, state, Volume, border, piston)

            for (let i of matter) {
                updateparticle(i, state, Volume, piston, null, null, 1, border)
            }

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
        sync(Pressure, PressureReadout)
    }
}


new p5(avogadro_sim);
// new p5(template_sim);
new p5(ideal_sim);