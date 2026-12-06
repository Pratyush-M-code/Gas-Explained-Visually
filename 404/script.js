function sim_404(p) {
    let state, side, diameter, selected

    p.setup = function () {
        // Setting up intial values
        state = newStateSimulation('404', 64, 25, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('404')
        matter = balls_init(state, 20)

        Pressure = newStatePressure(60, 'set')
        Temperature = newStateTemperature(60, 'set', 20, 20)
        Volume = newStateVolume(60, 'set', 10, 20)
        border = [state.canvasSize, state.canvasSize, 0, 0]
    }

    // For dragging
    p.mousePressed = function () {
        for (let i of matter) {
            if (mouseInteract(i, p.mouseX, p.mouseY, state.diameter)) {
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

        for (let i of matter) {
            updateparticle(i, state, Volume, null, null, 1, border)

            p.fill("black");
            p.noStroke()
            p.circle(i.x, i.y, state.diameter - 0.1)
        }

        // Drag Vector
        if (selected) {
            applyForce(selected, state, p.mouseX, p.mouseY, { forceMultiplier: 0.5, maxForce: 10 })
            p.stroke('black')
            drawVector(p, p.mouseX, p.mouseY, selected.x, selected.y)
        }
    }
}

new p5(sim_404);