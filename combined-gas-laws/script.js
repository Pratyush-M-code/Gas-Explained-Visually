function boyle_law_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, VolumeUI, PressureReadout, PVGraph, selected

    p.setup = function () {
        state = newStateSimulation('boyle_law_sim', 600, 6, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('boyle_law_sim')
        matter = balls_init(state, 300)

        Pressure = newStatePressure(60, 'variable')
        Temperature = newStateTemperature(60, 'fixed', 0.1, 200)
        Volume = newStateVolume(60, 'set', 10, 20)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        VolumeUI = newSlider(Volume, 'boyle-law-volume', 'boyle-law-volume-readout', (state.canvasSize / 3) * state.canvasSize, state.canvasSize ** 2, 1, ' unit^2')
        PressureReadout = newReadout('boyle-law-pressure-readout', 10 ** 5, ' Pa')

        //chart
        PVGraph = newGraph('boyle_law_graph', 'Pressure Vs Volume', 'Volume (unit²)', 'Pressure (Pa)', 150, 100)
        Plotly.newPlot(PVGraph.div, [PVGraph.design], PVGraph.labels)

        getUserVisible(state)

        state.speed = 2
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
            updateVolume(matter, state, Volume, border)

            for (let i of matter) {
                updateparticle(i, state, Volume, null, null, 1, border)
            }

            updatePressure(matter, state, Pressure, border)
            updateTemperature(matter, state, Temperature, border)
        }

        p.background(p.color('#a7a7a7'));
        for (let i of matter) {
            p.fill("black");
            p.noStroke()
            p.circle(i.x, i.y, state.diameter - 0.1)
        }
        sync(Pressure, PressureReadout)
        drawPiston(p, state, border)

        if (selected) {
            applyForce(selected, state, p.mouseX, p.mouseY, { forceMultiplier: 0.005, maxForce: 1 })
            p.stroke('black')
            drawVector(p, p.mouseX, p.mouseY, selected.x, selected.y)
        }
        updateGraph(PVGraph, Volume, Volume, Pressure, 1, 1e5)

    }
}

function charles_law_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, TemperatureUI, VolumeReadout, TVGraph, kelvin, lastTarget, volumeSum

    p.setup = function () {
        state = newStateSimulation('charles_law_sim', 150, 3, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('charles_law_sim')
        const KE = 75
        matter = balls_init(state, KE)
        const T0 = KE / matter.length
        kelvin = 300 / T0

        Pressure = newStatePressure(60, 'fixed')
        Temperature = newStateTemperature(60, 'set', 0.1, 50)
        Volume = newStateVolume(60, 'variable', 10, KE / (state.canvasSize * 0.375))
        border = [state.canvasSize, state.canvasSize, 0, 0]

        document.getElementById('charles-law-temperature').step = 'any'
        TemperatureUI = newSlider(Temperature, 'charles-law-temperature', 'charles-law-temperature-readout', 0.5 * T0, 2 * T0, kelvin, ' K')
        VolumeReadout = newReadout('charles-law-volume-readout', 1, ' unit²')

        //chart
        TVGraph = newGraph('charles_law_graph', 'Temperature Vs Volume', 'Volume (unit²)', 'Temperature (K)', 600, 300)
        Plotly.newPlot(TVGraph.div, [TVGraph.design], TVGraph.labels)

        getUserVisible(state)

        state.speed = 10
    }

    p.draw = function () {
        if (!state.userViewing) return

        for (let step = 0; step < state.speed; step++) {
            // for (let i of matter) updatematter(i, matter, state, 0, { attractiveCoff: 0, relativeSlowing: 1, retardation: 1, maxForce: 1 })


            checkcollision(matter, state)
            updateVolume(matter, state, Volume, border)

            for (let i of matter) {
                updateparticle(i, state, Volume, null, null, 1, border)
            }

            updatePressure(matter, state, Pressure, border)
            updateTemperature(matter, state, Temperature, border)

            updateGraph(TVGraph, Temperature, Volume, Temperature, 1, kelvin)
        }

        p.background(...bgTempChange(matter, Temperature))
        for (let i of matter) {
            p.fill("black")
            p.noStroke()
            p.circle(i.x, i.y, state.diameter - 0.1)
        }
        drawPiston(p, state, border)
        sync(Volume, VolumeReadout)
    }
}

// function charles_law_sim(p) {
//     let side, diameter, matter, view, selected, target_temperature, current_temperature, border, plunger;

//     const volume_readout = document.getElementById('charles-law-volume-readout')

//     let T0, forceExt, startPos, state_temperature = { iteration: 0, iteration_counter: 60, minVolumeFrames: 0, curveDrawn: false }
//     const temperature = document.getElementById('charles-law-temperature')
//     const temperature_readout = document.getElementById('charles-law-temperature-readout')


//     p.setup = function () {
//         side = getCanvasSize(400, 'charles_law_sim');
//         diameter = 5;
//         selected = null

//         p.createCanvas(side, side).parent('charles_law_sim');
//         matter = balls_init(200, side, 'charles_law_sim')
//         view = Visible('charles_law_sim');
//         border = [side, side, 0, 0]

//         //slider
//         temperature.max = 15
//         temperature.min = 2
//         temperature.value = 5
//         temperature.step = 0.05
//         T0 = temperature.value * 20
//         temperature_readout.textContent = T0 + ' K'
//         target_temperature = parseFloat(temperature.value)
//         current_temperature = target_temperature
//         temperature.addEventListener('input', () => {
//             target_temperature = temperature.value
//             temperature_readout.textContent = target_temperature * 20 + ' K'
//         })

//         matter = balls_vrandom(matter, matter.length * T0)

//         //plunger
//         forceExt = 10
//         startPos = 0.5
//         plunger = initPlunger(side, startPos, 1, forceExt, 0.9, true)
//         plunger.avgImpulse = forceExt

//         //chart
//         Plotly.newPlot('charles_law_graph', [{
//             x: [], y: [],
//             type: 'scatter',
//             mode: 'markers',
//             marker: { color: '#B7410E' }
//         }], {
//             title: 'Temperature Vs Volume',
//             xaxis: { title: 'Volume (unit²)' },
//             yaxis: { title: 'Temperature (K)' }
//         })
//     }

//     p.mousePressed = function () {
//         for (let i of matter) {
//             if (mouseInteract(i, p.mouseX, p.mouseY, diameter)) {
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
//         if (!view.visible) return

//         current_temperature += (parseFloat(temperature.value) - current_temperature) * 0.02
//         tempChange(matter, current_temperature * 20, 0.05);
//         p.background(...bgTempChange(matter, 50));

//         border = updatePlunger(plunger, matter, side, diameter, 0.05);
//         drawPlunger(p, side, plunger);

//         volume_readout.textContent = ((side - plunger.position) * side / 10000).toFixed(1) + ' unit^2'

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

//         if (selected) {
//             applyForce(selected, p.mouseX, p.mouseY, diameter, 0.01, 0.5)
//             p.stroke('black')
//             drawVector(p, p.mouseX, p.mouseY, selected.x, selected.y)
//         }

//         if (state_temperature.fresh) {
//             state_temperature.fresh = false
//             const vol_now = (side - plunger.position) * side / 10000
//             Plotly.extendTraces('charles_law_graph', { x: [[vol_now]], y: [[current_temperature * 20]] }, [0], 200)
//         } else {
//             state_temperature.iteration += 1
//             if (state_temperature.iteration >= state_temperature.iteration_counter) {
//                 state_temperature.fresh = true
//                 state_temperature.iteration = 0
//             }
//         }

//         if (temperature.value == temperature.min) {
//             state_temperature.minVolumeFrames++
//         } else {
//             state_temperature.minVolumeFrames = 0
//             state_temperature.curveDrawn = false
//         }

//         if (state_temperature.minVolumeFrames > 200 && !state_temperature.curveDrawn) {
//             const graphDiv = document.getElementById('charles_law_graph')
//             if (graphDiv.data.length > 1) {
//                 Plotly.deleteTraces('charles_law_graph', [1])
//             }
//             state_temperature.curveDrawn = true

//             let v_arr = graphDiv.data[0].x
//             let t_arr = graphDiv.data[0].y

//             let kSum = 0
//             for (let i = 0; i < v_arr.length; i++) {
//                 kSum += v_arr[i] / t_arr[i]
//             }
//             const k = kSum / v_arr.length

//             const t_min = temperature.min * 20
//             const t_max = temperature.max * 20

//             v_arr = [], t_arr = []
//             let stepper = 50
//             for (let i = 0; i <= stepper; i++) {
//                 const t_imp = t_min + (i / stepper) * (t_max - t_min)
//                 t_arr.push(t_imp)
//                 v_arr.push(k * t_imp)
//             }

//             Plotly.addTraces('charles_law_graph', {
//                 x: v_arr,
//                 y: t_arr,
//                 type: 'scatter',
//                 mode: 'lines',
//                 line: { color: '#9c2f00', dash: 'dash' },
//                 name: 'Theoretical V/T = k'
//             })
//         }

//     }
// }

// function gay_lussac_law_sim(p) {
//     let side, diameter, matter, view, selected, target, border;

//     let state_pressure = { impulse: 0, frames: 0, pressureSum: 0, n: 0, iteration_counter: 30 };
//     const pressure_readout = document.getElementById('gay-lussac-law-pressure-readout')

//     let T0, state_temperature = { iteration: 0, iteration_counter: 60, minVolumeFrames: 0, curveDrawn: false }
//     const temperature = document.getElementById('gay-lussac-law-temperature')
//     const temperature_readout = document.getElementById('gay-lussac-law-temperature-readout')


//     p.setup = function () {
//         side = getCanvasSize(400, 'gay_lussac_law_sim');
//         diameter = 5;
//         selected = null

//         p.createCanvas(side, side).parent('gay_lussac_law_sim');
//         matter = balls_init(200, side, 'gay_lussac_law_sim')
//         view = Visible('gay_lussac_law_sim');
//         border = [side, side, 0, 0]
//         target = 0

//         //slider
//         temperature.max = 15
//         temperature.min = 2
//         temperature.value = 5
//         temperature.step = 0.05
//         T0 = temperature.value * 20
//         temperature_readout.textContent = T0 + ' K'
//         target_temperature = parseFloat(temperature.value)
//         current_temperature = target_temperature
//         temperature.addEventListener('input', () => {
//             target_temperature = temperature.value
//             temperature_readout.textContent = target_temperature * 20 + ' K'
//         })

//         matter = balls_vrandom(matter, matter.length * T0)

//         //chart
//         Plotly.newPlot('gay_lussac_law_graph', [{
//             x: [], y: [],
//             type: 'scatter',
//             mode: 'markers',
//             marker: { color: '#B7410E' }
//         }], {
//             title: 'Temperature Vs Pressure',
//             xaxis: { title: 'Pressure (Pa)' },
//             yaxis: { title: 'Temperature (K)' }
//         })
//     }

//     p.mousePressed = function () {
//         for (let i of matter) {
//             if (mouseInteract(i, p.mouseX, p.mouseY, diameter)) {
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
//         if (!view.visible) return

//         current_temperature += (parseFloat(temperature.value) - current_temperature) * 0.02
//         tempChange(matter, current_temperature * 20, 0.05);
//         p.background(...bgTempChange(matter, 50));

//         readoutPressure(matter, pressure_readout, state_pressure, side, diameter, border);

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

//         if (selected) {
//             applyForce(selected, p.mouseX, p.mouseY, diameter, 0.01, 0.5)
//             p.stroke('black')
//             drawVector(p, p.mouseX, p.mouseY, selected.x, selected.y)
//         }

//         if (state_temperature.fresh) {
//             state_temperature.fresh = false
//             Plotly.extendTraces('gay_lussac_law_graph', { x: [[state_pressure.latest]], y: [[current_temperature * 20]] }, [0], 200)
//         } else {
//             state_temperature.iteration += 1
//             if (state_temperature.iteration >= state_temperature.iteration_counter) {
//                 state_temperature.fresh = true
//                 state_temperature.iteration = 0
//             }
//         }

//         if (temperature.value == temperature.min) {
//             state_temperature.minVolumeFrames++
//         } else {
//             state_temperature.minVolumeFrames = 0
//             state_temperature.curveDrawn = false
//         }

//         if (state_temperature.minVolumeFrames > 200 && !state_temperature.curveDrawn) {
//             const graphDiv = document.getElementById('gay_lussac_law_graph')
//             if (graphDiv.data.length > 1) {
//                 Plotly.deleteTraces('gay_lussac_law_graph', [1])
//             }
//             state_temperature.curveDrawn = true

//             let p_arr = graphDiv.data[0].x
//             let t_arr = graphDiv.data[0].y

//             let kSum = 0
//             for (let i = 0; i < p_arr.length; i++) {
//                 kSum += p_arr[i] / t_arr[i]
//             }
//             const k = kSum / p_arr.length

//             const t_min = temperature.min * 20
//             const t_max = temperature.max * 20

//             p_arr = [], t_arr = []
//             let stepper = 50
//             for (let i = 0; i <= stepper; i++) {
//                 const t_imp = t_min + (i / stepper) * (t_max - t_min)
//                 t_arr.push(t_imp)
//                 p_arr.push(k * t_imp)
//             }

//             Plotly.addTraces('gay_lussac_law_graph', {
//                 x: p_arr,
//                 y: t_arr,
//                 type: 'scatter',
//                 mode: 'lines',
//                 line: { color: '#9c2f00', dash: 'dash' },
//                 name: 'Theoretical P/T = k'
//             })
//         }

//     }
// }

// new p5(gay_lussac_law_sim);
new p5(charles_law_sim);
new p5(boyle_law_sim);