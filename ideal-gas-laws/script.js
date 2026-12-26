function avogadro_sim(p) {
    let state, matter, Pressure, Temperature, Volume, piston, border, NumberUI, VolumeReadout, selected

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

        VolumeReadout = newReadout('avogadro-volume-readout', 1, ' unit²')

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

            console.log(Pressure.latest)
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
    const accent = "#B7410E"

    p.setup = function () {
        width = window.innerWidth * 0.86
        height = window.innerHeight * 0.8
        s = Math.min(width / W, height / H)

        p.createCanvas(width, height).parent('ideal_gas_explainer')

        laws = ["Boyle's Law", "P ∝ 1/V", "Charles's Law", "V ∝ T", "Gay-Lussac's Law", "P ∝ T", "Avogadro's Law", "V ∝ n"]

        info = [
            { held: "T and n fixed", x: "V", y: "P", simple: "PV = k₁", f: u => u },
            { held: "P and n fixed", x: "V", y: "T", simple: "V / T = k₂", f: u => u },
            { held: "V and n fixed", x: "P", y: "V", simple: "P / T = k₃", f: u => u },
            { held: "P and T fixed", x: "n", y: "V", simple: "V / n = k₄", f: u => u },
        ]
        cards = info.map((d, i) => ({
            ...d,
            name: laws[i * 2],
            law: laws[i * 2 + 1],
            px: i % 2 ? 750 : 250,
            py: i < 2 ? 20 : 310,
            color: accent
        }))

        p.background("#a7a7a7")
        step = ["write", "draw", "combine", "final"]
        start = p.millis()
    }

    p.draw = function () {
        p.background("#a7a7a7")
        p.translate((width - W * s) / 2, (height - H * s) / 2)
        p.scale(s)
        p.textAlign(p.Center, p.Center)

        state = step[0]
        const t = p.millis() - start

        if (state == "write") {
        }
        if (state == "draw") {
        }
        if (state == "combine") {
        }
        if (state == "final") {
        }

        if (state != "final" && t > duration[state]) {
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

    // value transition of 0 to 1 of t from a to b
    function ease(t, a, b) {
        const x = p.constrain((t - a) / (b - a), 0, 1)
        return x * x * (3 - 2 * x)
    }

    // labels text aka writes
    function label(string, x, y, size, color = "#111111") {
        p.color(color)
        p.noStroke()
        p.fill(c)
        p.textSize(size)
        p.text(str, x, y)
    }

    // typing animation (from my last project)
    function typed(str, t, a, b) {
        return str.slice(0, Math.floor(str.length * p.constrain((t - a) / (b - a), 0, 1)))
    }
}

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
    }
}


new p5(avogadro_sim);
new p5(ideal_gas_explainer);
new p5(ideal_sim);