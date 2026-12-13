function sim_404(p) {
    let state, matter, Pressure, Temperature, Volume, border, VolumeUI, TemperatureUI, selected

    p.setup = function () {
        // Setting up intial values
        state = newStateSimulation('404', 64, 25, 1, 4000, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('404')
        matter = balls_init(state, 1000)

        Pressure = newStatePressure(60, 'variable')
        Temperature = newStateTemperature(60, 'set', 0.1, 200)
        Volume = newStateVolume(60, 'set', 10, 20)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        VolumeUI = newSlider(Volume, '404-volume', '404-volume-readout', (state.canvasSize / 3) * state.canvasSize, state.canvasSize ** 2, 1, ' unit^2')
        TemperatureUI = newSlider(Temperature, '404-temperature', '404-temperature-readout', 2, 15, 1, " K")
    }

    // For dragging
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
        p.background(p.color('#ffffff'));

        for (let i of matter) {
            updatematter(i, matter, state, 0, { attractiveCoff: 0, relativeSlowing: 1, retardation: 1, maxForce: 1 })
        }

        checkcollision(matter, state)
        updateVolume(matter, state, Volume, border)

        for (let i of matter) {
            updateparticle(i, state, Volume, null, null, 1, border)
            p.fill("black");
            p.noStroke()
            p.circle(i.x, i.y, state.diameter - 0.1)
        }

        updatePressure(matter, state, Pressure, border)
        updateTemperature(matter, state, Temperature, border)
        bgTempChange(matter, Temperature)
        drawPiston(p, state, border)

        // Drag Vector
        if (selected) {
            applyForce(selected, state, p.mouseX, p.mouseY, { forceMultiplier: 0.005, maxForce: 1 })
            p.stroke('black')
            drawVector(p, p.mouseX, p.mouseY, selected.x, selected.y)
        }

        console.log(Pressure.latest, Volume.latest, Temperature.latest, border)
    }
}

new p5(sim_404);