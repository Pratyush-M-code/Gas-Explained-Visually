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

function real_gas_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, piston, SizeUI, SizeReadout, diameter, sizeControl, attractionControl, AttractionUI, AttractionUI_readout, attractiveCoff, ZGraph

    p.setup = function () {
        state = newStateSimulation('real_gas_sim', 400, 5, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('real_gas_sim')
        matter = balls_init(state, 500)

        let iterationLimit = 50
        Pressure = newStatePressure(iterationLimit, "variable")
        Temperature = newStateTemperature(iterationLimit, "fixed", 0.1, 20)
        Volume = newStateVolume(iterationLimit, "variable")
        piston = newPiston(40, 10)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        SizeUI = document.getElementById('real-size-range')
        SizeReadout = document.getElementById('real-size-range-readout')
        SizeUI.min = 0
        SizeUI.max = 20
        SizeUI.value = 5
        diameter = SizeUI.value
        SizeUI.step = 0.001
        SizeReadout.textContent = SizeUI.value

        AttractionUI = document.getElementById('real-attraction-range')
        AttractionUI_readout = document.getElementById('real-attraction-range-readout')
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


        //chart
        ZGraph = newGraph('ZGraph', 'Compressibility Factor Vs Iteration', 'Iteration', 'Compressibility Factor (Z)', 100, 100)
        ZGraph.design.mode = 'lines+markers'
        ZGraph.design.line = { shape: 'spline', smoothing: 0.8, color: '#B7410E' }
        ZGraph.labels.shapes = [{
            type: 'line', xref: 'paper', x0: 0, x1: 1, y0: 1, y1: 1,
            line: { color: '#444', dash: 'dot' }
        }]
        Plotly.newPlot(ZGraph.div, [ZGraph.design], ZGraph.labels)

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
        updateZGraph(ZGraph, [attractionControl, sizeControl], Pressure, Volume, Temperature, matter.length)
    }

    function updateZGraph(graph, controls, pressure, volume, temperature, N) {
        let tg = graph.trigger

        const currentTarget = controls.reduce((sum, c) => sum + Number(c.target), 0)

        if (currentTarget !== tg.lastTarget) {
            tg.lastTarget = currentTarget
            tg.steady = 0
            tg.xSum = 0
            tg.ySum = 0
        }
        tg.steady++

        if (tg.steady > tg.wait && tg.steady <= tg.wait + tg.samples) {
            const Z = pressure.latest / ((N * temperature.latest) / volume.latest)
            tg.xSum += tg.steady
            tg.ySum += Z
        }
        if (tg.steady === tg.wait + tg.samples) {
            tg.count = (tg.count || 0) + 1
            Plotly.extendTraces(graph.div, {
                x: [[tg.count]],
                y: [[tg.ySum / tg.samples]]
            }, [0], 200)
        }
    }
}


new p5(real_gas_sim);
new p5(a_sim);
new p5(b_sim);