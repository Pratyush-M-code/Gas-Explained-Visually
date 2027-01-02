function volume_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, piston, selected

    p.setup = function () {
        state = newStateSimulation('volume_sim', 150, 20, 1, 1000, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('volume_sim')
        matter = balls_init(state, 100)

        let iterationLimit = 60
        Pressure = newStatePressure(iterationLimit, "variable")
        Temperature = newStateTemperature(iterationLimit, "variable", 0.01, 20)
        Volume = newStateVolume(iterationLimit, "fixed")
        piston = newPiston(40, 10)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        getUserVisible(state)
        state.speed = 3
    }

    p.draw = function () {
        if (!state.userViewing) return

        for (let step = 0; step < state.speed; step++) {
            for (let i of matter) updatematter(i, matter, state, 0, { attractiveCoff: 3, relativeSlowing: 0.9, retardation: 0.9, maxForce: Infinity })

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
    }
}

function pressure_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, piston, selected

    p.setup = function () {
        state = newStateSimulation('pressure_sim', 80, 10, 1, 1000, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('pressure_sim')
        matter = balls_init(state, 100)

        let iterationLimit = 60
        Pressure = newStatePressure(iterationLimit, "variable")
        Temperature = newStateTemperature(iterationLimit, "variable", 0.01, 20)
        Volume = newStateVolume(iterationLimit, "fixed")
        piston = newPiston(40, 10)
        border = [state.canvasSize, state.canvasSize, 0, 0]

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
            if (i.vx > 0 && i.vx > Math.abs(i.vy)) {
                p.fill("black")
                p.noStroke()
                p.circle(i.x, i.y, state.diameter - 0.1)
            } else {
                p.fill("#686868")
                p.noStroke()
                p.circle(i.x, i.y, state.diameter - 0.1)
            }
        }
        drawPiston(p, state, border)
    }
}

function temperature_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, piston, selected

    p.setup = function () {
        state = newStateSimulation('temperature_sim', 100, 10, 1, 1000, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('temperature_sim')
        matter = balls_init(state, 100)

        let iterationLimit = 60
        Pressure = newStatePressure(iterationLimit, "variable")
        Temperature = newStateTemperature(iterationLimit, "set", 0.01, 20)
        Volume = newStateVolume(iterationLimit, "fixed")
        piston = newPiston(40, 10)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        Temperature.target = 0.05
        selected = 1

        getUserVisible(state)
        state.speed = 2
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
        drawPiston(p, state, border)

        Temperature.target = Temperature.target + (selected * 0.05)
        if (Temperature.target > 10) {
            selected = -1
        }
        if (Temperature.target < 0.1) {
            selected = 1
        }
    }
}



// function combined_gas_sim(p) {
//     let side, diameter, matter, view, selected, current_temperature, border, plunger;

//     let T0, forceExt, startPos, state_temperature = { iteration: 0, iteration_counter: 60, minVolumeFrames: 0, curveDrawn: false }
//     const temperature = {}

//     p.setup = function () {
//         el = document.getElementById('combined_gas_sim')
//         side = getCanvasSize(el.clientWidth, 'combined_gas_sim');
//         diameter = 5;
//         selected = null

//         p.createCanvas(side, side).parent('combined_gas_sim');
//         matter = balls_init(200, side, 'combined_gas_sim')
//         view = Visible('combined_gas_sim');
//         border = [side, side, 0, 0]

//         //slider
//         temperature.max = 15
//         temperature.min = 5
//         temperature.value = 10
//         temperature.step = 0.05
//         T0 = temperature.value * 20
//         current_temperature = temperature.value

//         matter = balls_vrandom(matter, matter.length * T0)

//         //plunger
//         plunger = initPlunger(side, 0.45, 1, 13, 0.9, true)
//         plunger.avgImpulse = 183
//     }

//     p.draw = function () {
//         if (!view.visible) return

//         temperature.value = 10 + 5 * Math.sin(p.frameCount * 0.0075)
//         current_temperature += (parseFloat(temperature.value) - current_temperature) * 0.02
//         tempChange(matter, current_temperature * 20, 0.05);
//         p.background(p.color('#a7a7a7'));

//         border = updatePlunger(plunger, matter, side, diameter, 0.1);
//         drawPlunger(p, side, plunger);


//         for (let i of matter) {
//             updatematter(i, matter, 0, 0, 1, 1, 1, diameter)
//         }
//         checkcollision(matter, diameter)

//         for (let i of matter) {
//             updateparticle(i, side, diameter, 1, border)
//             p.fill("black");
//             p.noStroke()
//             p.circle(i.x, i.y, diameter - 0.1)
//         }

//     }
// }

// function ideal_gas_sim(p) {
//     let side, diameter, matter, view, selected, current_temperature, border, plunger;

//     let T0, forceExt, startPos, state_temperature = { iteration: 0, iteration_counter: 60, minVolumeFrames: 0, curveDrawn: false }
//     const temperature = {}

//     p.setup = function () {
//         el = document.getElementById('ideal_gas_sim')
//         side = getCanvasSize(el.clientWidth, 'ideal_gas_sim');
//         diameter = 5;
//         selected = null

//         p.createCanvas(side, side).parent('ideal_gas_sim');
//         matter = balls_init(200, side, 'ideal_gas_sim')
//         view = Visible('ideal_gas_sim');
//         border = [side, side, 0, 0]

//         //slider
//         temperature.max = 15
//         temperature.min = 5
//         temperature.value = 10
//         temperature.step = 0.05
//         T0 = temperature.value * 20
//         current_temperature = temperature.value

//         matter = balls_vrandom(matter, matter.length * T0)

//         //plunger
//         plunger = initPlunger(side, 0.45, 1, 13, 0.9, true)
//         plunger.avgImpulse = 183
//     }

//     p.draw = function () {
//         if (!view.visible) return

//         current_temperature += (parseFloat(temperature.value) - current_temperature) * 0.02
//         tempChange(matter, current_temperature * 20, 0.05);
//         p.background(p.color('#a7a7a7'));

//         border = updatePlunger(plunger, matter, side, diameter, 0.1);
//         drawPlunger(p, side, plunger);


//         for (let i of matter) {
//             updatematter(i, matter, 0, 0, 1, 1, 1, diameter)
//         }
//         checkcollision(matter, diameter)

//         for (let i of matter) {
//             updateparticle(i, side, diameter, 1, border)
//             p.fill("black");
//             p.noStroke()
//             p.circle(i.x, i.y, diameter - 0.1)
//         }

//     }
// }

new p5(volume_sim)
new p5(pressure_sim)
new p5(temperature_sim)
// new p5(combined_gas_sim)
// new p5(ideal_gas_sim)


// function pressure_sim(p) {
//     let state, matter, Pressure, Temperature, Volume, border, piston, selected

//     p.setup = function () {
//         state = newStateSimulation('pressure_sim', 200, 15, 1, 1000, 0)
//         p.createCanvas(state.canvasSize, state.canvasSize).parent('pressure_sim')
//         matter = balls_init(state, 100)

//         let iterationLimit = 60
//         Pressure = newStatePressure(iterationLimit, "variable")
//         Temperature = newStateTemperature(iterationLimit, "variable", 0.01, 20)
//         Volume = newStateVolume(iterationLimit, "fixed")
//         piston = newPiston(40, 10)
//         border = [state.canvasSize, state.canvasSize, 0, 0]

//         getUserVisible(state)
//         state.speed = 3
//     }

//     p.draw = function () {
//         if (!state.userViewing) return

//         for (let step = 0; step < state.speed; step++) {
//             for (let i of matter) updatematter(i, matter, state, 0, { attractiveCoff: 0, relativeSlowing: 1, retardation: 1, maxForce: 1 })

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
//     }
// }