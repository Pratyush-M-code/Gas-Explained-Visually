function boyle_law_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, piston, VolumeUI, PressureReadout, PVGraph, selected

    p.setup = function () {
        state = newStateSimulation('boyle_law_sim', 600, 6, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('boyle_law_sim')
        matter = balls_init(state, 300)

        Pressure = newStatePressure(60, 'variable')
        Temperature = newStateTemperature(60, 'fixed', 0.1, 200)
        Volume = newStateVolume(60, 'set')
        border = [state.canvasSize, state.canvasSize, 0, 0]
        piston = newPiston(10, 20)

        VolumeUI = newSlider(Volume, 'boyle-law-volume', 'boyle-law-volume-readout', (state.canvasSize / 3) * state.canvasSize, state.canvasSize ** 2, 0.001, ' unit^2')
        PressureReadout = newReadout('boyle-law-pressure-readout', 10 ** 5, ' Pa')

        //chart
        PVGraph = newGraph('boyle_law_graph', 'Pressure Vs Volume', 'Volume (unit²)', 'Pressure (Pa)', 100, 100)
        Plotly.newPlot(PVGraph.div, [PVGraph.design], PVGraph.labels)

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
    let state, matter, Pressure, Temperature, Volume, border, piston, TemperatureUI, VolumeReadout, TVGraph, kelvin, lastTarget, volumeSum

    p.setup = function () {
        state = newStateSimulation('charles_law_sim', 150, 3, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('charles_law_sim')
        const KE = 75
        matter = balls_init(state, KE)
        const T0 = KE / matter.length
        kelvin = 300 / T0

        Pressure = newStatePressure(60, 'fixed')
        Temperature = newStateTemperature(60, 'set', 0.1, 30)
        Volume = newStateVolume(60, 'variable')
        border = [state.canvasSize, state.canvasSize, 0, 0.625 * state.canvasSize]
        for (const q of matter) q.y = border[3] + (q.y / state.canvasSize) * (state.canvasSize - border[3])
        piston = newPiston(100, null)

        document.getElementById('charles-law-temperature').step = 'any'
        TemperatureUI = newSlider(Temperature, 'charles-law-temperature', 'charles-law-temperature-readout', 0.5 * T0, 2 * T0, kelvin, ' K')
        VolumeReadout = newReadout('charles-law-volume-readout', 0.001, ' unit²')

        //chart
        TVGraph = newGraph('charles_law_graph', 'Temperature Vs Volume', 'Volume (unit²)', 'Temperature (K)', 2500, 500)
        Plotly.newPlot(TVGraph.div, [TVGraph.design], TVGraph.labels)

        getUserVisible(state)

        state.speed = 20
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

function gay_lussac_law_sim(p) {
    let state, matter, Pressure, Temperature, Volume, border, piston, TemperatureUI, PressureReadout, TPGraph, kelvin

    p.setup = function () {
        state = newStateSimulation('gay_lussac_law_sim', 75, 5, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('gay_lussac_law_sim')
        const KE = 75
        matter = balls_init(state, KE)
        const T0 = KE / matter.length
        kelvin = 300 / T0

        Pressure = newStatePressure(60, 'variable')
        Temperature = newStateTemperature(60, 'set', 0.1, 30)
        Volume = newStateVolume(60, 'fixed')
        border = [state.canvasSize, state.canvasSize, 0, 0]
        piston = newPiston(10, KE / (state.canvasSize * 0.375))

        document.getElementById('gay-lussac-law-temperature').step = 'any'
        TemperatureUI = newSlider(Temperature, 'gay-lussac-law-temperature', 'gay-lussac-law-temperature-readout', 0.5 * T0, 2 * T0, kelvin, ' K')
        PressureReadout = newReadout('gay-lussac-law-pressure-readout', 10 ** 5, ' Pa')

        //chart
        TPGraph = newGraph('gay_lussac_law_graph', 'Temperature Vs Pressure', 'Pressure (Pa)', 'Temperature (K)', 600, 300)
        Plotly.newPlot(TPGraph.div, [TPGraph.design], TPGraph.labels)

        getUserVisible(state)

        state.speed = 10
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

            updateGraph(TPGraph, Temperature, Pressure, Temperature, 10 ** 5, kelvin)
        }

        p.background(...bgTempChange(matter, Temperature))
        for (let i of matter) {
            p.fill("black")
            p.noStroke()
            p.circle(i.x, i.y, state.diameter - 0.1)
        }
        sync(Pressure, PressureReadout)
    }
}

new p5(gay_lussac_law_sim);
new p5(charles_law_sim);
new p5(boyle_law_sim);