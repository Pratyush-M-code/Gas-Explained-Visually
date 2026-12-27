function avogadro_sim(p) {
    let state, matter, Pressure, Temperature, Volume, piston, border, NumberUI, VolumeReadout, VolumeExplainReadout, selected

    p.setup = function () {
        state = newStateSimulation('avogadro_sim', 40, 8, 1, 400, 0)
        p.createCanvas(state.canvasSize, state.canvasSize).parent('avogadro_sim')
        matter = balls_init(state, 100)

        let iterationLimit = 45
        Pressure = newStatePressure(iterationLimit, "fixed")
        Pressure.target = 0.003419890234277848
        Temperature = newStateTemperature(iterationLimit, "fixed", 0.1, 20)
        Volume = newStateVolume(iterationLimit, "variable")
        piston = newPiston(40, 1.5)
        border = [state.canvasSize, state.canvasSize, 0, 0]

        // NumberReadout = newSlider(Temperature, 'temperature-range', 'temperature-readout', 0.5 * (intialKE / matter.length), 2 * (intialKE / matter.length), kelvin, ' K')

        VolumeReadout = newReadout('avogadro-volume-readout', 0.001, ' unit²')
        VolumeExplainReadout = newReadout('avogadro-volume-explain-readout', 0.001, ' unit²')
        NumberUI = document.getElementById('avogadro-particles-explain-reset')

        getUserVisible(state)

        state.speed = 3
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
            x: p.mouseX, y: p.mouseY, vx, vy, oldVx: vx, oldVy: vy, drawn: true
        })
        state.nballs = matter.length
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
        sync(Volume, VolumeExplainReadout)
        NumberUI.textContent = matter.length

        let reset = document.getElementById('avogadro-particles-reset')
        reset.onclick = () => p.setup()
    }
}

function ideal_gas_explainer(p) {
    let state, step, width, height, W = 1000, H = 600, laws, info, cards, start
    const duration = {
        write: 6000,
        draw: 8000,
        combine: 7000,
        final: 6000
    }
    const accent = "#B7410E", colour = "#111111"

    p.setup = function () {
        width = window.innerWidth * 0.86
        height = window.innerHeight * 0.8
        s = Math.min(width / W, height / H)

        p.createCanvas(width, height).parent('ideal_gas_explainer')

        laws = ["Boyle's Law", "P ∝ 1/V", "Charles's Law", "V ∝ T", "Gay-Lussac's Law", "P ∝ T", "Avogadro's Law", "V ∝ n"]

        info = [
            { held: "T and n fixed", x: "V", y: "P", simple: "P ∝ 1/V", f: u => 0.18 / (u * 0.82 + 0.18) },
            { held: "P and n fixed", x: "V", y: "T", simple: "V ∝ T", f: u => u },
            { held: "V and n fixed", x: "P", y: "T", simple: "P ∝ T", f: u => u },
            { held: "P and T fixed", x: "n", y: "V", simple: "V ∝ n", f: u => u },
        ]
        cards = info.map((d, i) => ({
            ...d,
            name: laws[i * 2],
            law: laws[i * 2 + 1],
            px: i % 2 ? 750 : 250,
            py: i < 2 ? 20 : 310,
        }))

        p.background("#a7a7a7")
        step = ["write", "draw", "combine", "final"]
        start = p.millis()
    }

    p.draw = function () {
        p.background("#a7a7a7")
        p.translate((width - W * s) / 2, (height - H * s) / 2)
        p.scale(s)
        p.textAlign(p.CENTER, p.CENTER)

        state = step[0]
        const dt = p.millis() - start

        if (state == "write") {
            cards.forEach((c, i) => {
                let x = i * 1200
                label(typed(c.name, dt, x, x + 700), c.px, c.py + 30, 30, accent)
                label(typed(c.law, dt, x + 700, x + 1200), c.px, c.py + 75, 36)
            })
        }
        if (state == "draw") {
            const grow = ease(dt, 300, 4000)
            const snap = ease(dt, 5000, 6500)

            cards.forEach(c => {
                label(c.name, c.px, c.py + 30, 30, accent)
                label(snap < 0.5 ? c.law : c.simple, c.px, c.py + 75, 36)

                const dx = c.px - 100, dy = c.py + 240, dw = 200, dh = 130
                p.stroke(40); p.strokeWeight(2)
                p.line(dx, dy, dx + dw, dy)
                p.line(dx, dy, dx, dy - dh)

                p.noFill(); p.stroke(accent); p.strokeWeight(4)
                p.beginShape()
                for (let i = 0; i <= grow; i += 0.01) {
                    p.vertex(dx + i * dw, dy - c.f(i) * dh)
                }
                p.endShape()

                p.noStroke(); p.fill(accent)
                p.circle(dx + grow * dw, dy - c.f(grow) * dh, 12)

                label(c.y, dx - 18, dy - dh / 2, 22)
                label(c.x, dx + dw + 18, dy, 22)
                label(c.held, c.px, dy + 25, 18)
            })
        }
        if (state == "combine") {
            const move = ease(dt, 500, 2000)
            const parts = [
                { card: cards[0], text: "V ∝ 1/P", x: 250 },
                { card: cards[1], text: "V ∝ T", x: 500 },
                { card: cards[3], text: "V ∝ n", x: 750 }
            ]

            parts.forEach(q => {
                const x = p.lerp(q.card.px, q.x, move)
                const y = p.lerp(q.card.py + 75, 150, move)
                label(q.card.name, x, y - 45, 30, accent)
                label(move < 0.5 ? q.card.simple : q.text, x, y, 36)
            })

            if (dt > 2500) {
                label("↓", 500, 225, 48)
                label("V ∝ nT / P", 500, 300, 56)
            }
            if (dt > 4500) {
                label(cards[2].name, 500, 420, 30, accent)
                label(cards[2].simple, 500, 465, 36)
                label("Check: with V and n fixed, V ∝ nT / P gives P ∝ T  ✓", 500, 530, 24)
            }
        }
        if (state == "final") {
            if (dt < 1500) {
                label("V ∝ nT / P", 500, 300, 56)
                return
            }

            const move = ease(dt, 3000, 4500)
            const y = 300

            label("One gas constant: R = 8.314 J/(mol·K)", 500, 90, 28)
            label("P", p.lerp(580, 345, move), p.lerp(y + 40, y, move), 72, accent)
            label("V", p.lerp(375, 400, move), y, 72)
            label("=", 470, y, 72)
            label("nRT", 580, p.lerp(y - 40, y, move), 72)

            if (move < 0.5) {
                p.stroke(colour)
                p.strokeWeight(4)
                p.line(505, y, 655, y)
            }

            if (dt > 4800) label("The Ideal Gas Equation", 500, 440, 40, accent)
        }

        if (state != "final" && dt > duration[state]) {
            step.shift()
            start = p.millis()
        }
    }

    p.windowResized = function () {
        width = window.innerWidth * 0.86
        height = window.innerHeight * 0.8
        s = Math.min(width / W, height / H)
        p.resizeCanvas(width, height)
    }

    p.mousePressed = function () {
        if (p.mouseX < 0 || p.mouseX > width || p.mouseY < 0 || p.mouseY > height) return

        const scenes = ["write", "draw", "combine", "final"]
        const current = scenes.length - step.length
        const previous = Math.max(current - 1, 0)

        step = scenes.slice(previous)
        start = p.millis()
    }

    // value transition of 0 to 1 of t from a to b
    function ease(dt, a, b) {
        const x = p.constrain((dt - a) / (b - a), 0, 1)
        return x * x * (3 - 2 * x)
    }

    // labels text aka writes
    function label(string, x, y, size, color = colour) {
        const c = p.color(color)
        p.noStroke()
        p.fill(c)
        p.textSize(size)
        p.text(string, x, y)
    }

    // typing animation (from my last project)
    function typed(str, dt, a, b) {
        return str.slice(0, Math.floor(str.length * p.constrain((dt - a) / (b - a), 0, 1)))
    }
}

function ideal_sim(p) {
    let state, matter, Pressure, Temperature, Volume, piston, border, VolumeUI, TemperatureUI, PressureReadout, TemperatureExplainReadout, PressureExplainReadout, VolumeExplainReadout, selected, s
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

        VolumeUI = newSlider(Volume, 'ideal-volume-range', 'ideal-volume-range-readout', (state.canvasSize / 3) * state.canvasSize, state.canvasSize ** 2, 0.001, ' unit^2')
        kelvin = 300 / (intialKE / matter.length)
        TemperatureUI = newSlider(Temperature, 'ideal-temperature-range', 'ideal-temperature-range-readout', 0.5 * (intialKE / matter.length), 2 * (intialKE / matter.length), kelvin, ' K')

        VolumeExplainReadout = newReadout('ideal-volume-explain-readout', 0.001, ' unit²')
        PressureExplainReadout = document.getElementById('ideal-pressure-explain-readout')
        PressureReadout = newReadout('ideal-pressure-readout', 10 ** 5, ' Pa')
        TemperatureExplainReadout = newReadout('ideal-temperature-explain-readout', kelvin, ' K')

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
        sync(Pressure, PressureReadout)
        PressureExplainReadout.textContent = Math.round(((200 * 1.0186 * Temperature.latest) / Volume.latest) * 10 ** 5)
        sync(Volume, VolumeExplainReadout)
        sync(Temperature, TemperatureExplainReadout)
    }
}


new p5(avogadro_sim);
new p5(ideal_gas_explainer);
new p5(ideal_sim);