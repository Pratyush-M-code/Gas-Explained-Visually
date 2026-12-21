class stateSimulation {
    containerId = ""; // to be init
    nballs = 0; // to be init
    diameter = 0; // to be init
    wallReboundCoff = 0; // to be init
    gravity = 0; // optional
    canvasSize = 0; // set by getCanvasSize()
    userViewing = false; // set by getUserVisible()
    speed = 1;
    selectedParticle = null;
    contextTimer = 3600000;
    matter = {
        attractiveCoff: 0,
        relativeSlowing: 0,
        retardation: 0,
        maxForce: 0,
    };
    forceVector = {
        forceMultiplier: 0,
        maxForce: 0,
    }
}

/**
 * Step 1 of starting your Simulation
 * @param {String} containerId - Div that will contain Canvas
 * @param {number} nballs - Number of balls
 * @param {number} diameter - Diameter of balls
 * @param {number} wallReboundCoff - Energy loss on hitting walls
 * @param {number} maxSize Largest possible canvas size
 * @param {number} gravity - Gravity (tends to 0)
 * @returns 
 */
function newStateSimulation(containerId, nballs, diameter, wallReboundCoff, maxSize, gravity = 0) {
    let temp = Object.assign(new stateSimulation, { containerId, nballs, diameter, wallReboundCoff, gravity })

    // Gets Client Width
    const container = document.getElementById(temp.containerId);
    let available
    if (container && container.clientWidth > 0) {
        available = container.clientWidth
    }
    else {
        available = window.innerWidth * 0.9
    }
    temp.canvasSize = Math.min(maxSize, available)
    return temp
}

class entry {
    timer = 0;
    pressure = 0;
    temperature = 0;
    volume = 0;
    work = 0;
    heat_exchange = 0;
}


/**
 * To check if user views the Sim
 * @param {state} state State of Simulation
 */
function getUserVisible(state) {
    state.userViewing = false
    const element = document.getElementById(state.containerId)
    if (element && 'IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
            state.userViewing = entries[0].isIntersecting
        }).observe(element)
    } else {
        state.userViewing = true
    }
}

/**
 * Use in p.setup() to create the balls array and set their initial positions and KE.
 * @param {state} state - State of the simulation
 * @param {number} KE - Initial Kinetic Energy
 * @param {number} [spacing] - Space between particles
 * @param {number} [offset] - Extra space used to offset alternate rows
 * @returns {Object[]} Particles array
 */
function balls_init(state, KE, spacing = undefined, offset = undefined) {
    let container, available, proportionalballs, rows, posx = 0, posy, index = 0
    let particles = []

    container = document.getElementById(state.containerId)
    available = (container && container.clientWidth > 0) ? container.clientWidth : window.innerWidth * 0.9

    proportionalballs = state.nballs * ((available / 400) ** 2)
    state.nballs = Math.min(state.nballs, proportionalballs)

    rows = Math.ceil(state.nballs / Math.sqrt(state.nballs))
    spacing = (spacing === undefined) ? Math.round(state.canvasSize / (rows + 1)) : spacing
    offset = (offset === undefined) ? 0 : offset

    setter:
    for (let x = 0; x < rows; x++) {
        posx = (x % 2 == 0) ? posx + spacing : posx + spacing + offset
        posy = 0
        for (let y = 0; y < rows; y++) {
            posy = posy + spacing
            particles.push({ x: posx, y: posy, vx: 0, vy: 0 })
            index = index + 1
            if (index >= state.nballs) { break setter }
        }
        if (index >= state.nballs) { continue }
    }

    // adding KE
    let total = 0, avgx = 0, avgy = 0;

    for (let p of particles) {
        p.vx = Math.random() * 2 - 1;
        p.vy = Math.random() * 2 - 1;
        total += p.vx * p.vx + p.vy * p.vy;
        avgx += p.vx
        avgy += p.vy
    }

    avgx /= state.nballs; avgy /= state.nballs;
    for (let p of particles) {
        p.vx -= avgx;
        p.vy -= avgy;
    }
    total -= state.nballs * (avgx * avgx + avgy * avgy);

    if (total === 0 || particles.length === 0) return particles;
    let scale = Math.sqrt((2 * KE) / total);

    for (let p of particles) {
        p.vx *= scale;
        p.vy *= scale;
        p.oldVx = p.vx
        p.oldVy = p.vy
    }

    return particles
}

//Physics Stuff

/**
 * To keep particle bounded in border array
 * @param {Object} element Runs on each particle independantly
 * @param {state} state State of Simulation (if not needed input null)
 * @param {state} state_volume State of Volume (if not needed input null)
 * @param {state} piston Goes with state of Volume (if not needed input null)
 * @param {path} path_work Path of Work (if not needed input null)
 * @param {path} path_heat_exchange Path of Heat Exchange
 * @param {number} wallReboundCoff Rebound from wall
 * @param {number[]} [border] - Optional [wallposX, wallposY, wall0X, wall0Y] to override the boundary. Defaults canvas.
*/
function updateparticle(element, state, state_volume, piston, path_work, path_heat_exchange, wallReboundCoff = state.wallReboundCoff, border = [state.canvasSize, state.canvasSize, 0, 0]) {
    element.x += element.vx
    element.y += element.vy
    state.wallReboundCoff = wallReboundCoff

    function integratePathHeatExchange(oldSpeed, speed) {
        let ke_before = 0.5 * oldSpeed * oldSpeed
        if (path_heat_exchange) {
            let ke_after = 0.5 * speed * speed
            path_heat_exchange.data_store.rebound_dQ = (path_heat_exchange.data_store.rebound_dQ || 0) + (ke_after - ke_before)
        }
    }

    const radius = state.diameter / 2
    if (element.x > border[0] - radius || element.x < border[2] + radius) {
        let speedBefore = element.vx
        element.x = Math.max(border[2] + radius, Math.min(border[0] - radius, element.x))
        element.vx *= -state.wallReboundCoff
        integratePathHeatExchange(speedBefore, element.vx)
    }
    if (element.y > border[1] - radius) {
        let speedBefore = element.vy
        element.y = Math.min(border[1] - radius, element.y)
        element.vy *= -state.wallReboundCoff
        integratePathHeatExchange(speedBefore, element.vy)
    }
    if (element.y < border[3] + radius) {
        let speedBefore = element.vy
        element.y = border[3] + radius
        if (state_volume) {
            const pv = piston.velocity
            const rvy = element.vy - pv
            if (rvy < 0) {
                element.vy = pv - rvy * state.wallReboundCoff
                piston.frame_impulse += (1 + state.wallReboundCoff) * Math.abs(rvy)
                if (path_work && path_work.freedom === "microscopic") {
                    let dW = -2 * rvy * pv
                    path_work.data_store.frame_dW = (path_work.data_store.frame_dW || 0) + dW
                }
            }
        } else {
            element.vy *= -state.wallReboundCoff
            integratePathHeatExchange(speedBefore, element.vy)
        }
    }
    element.oldVx = element.vx;
    element.oldVy = element.vy;
}

/**
 * Checks for collisions and applies proper elastic collisions
 * @param {Object[]} particles Particles Array
 * @param {state} state State of Simulation
 */
function checkcollision(particles, state) {
    let diameter = state.diameter
    for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
            let element = particles[a];
            let j = particles[b];

            let dx = j.x - element.x;
            let dy = j.y - element.y;
            let dist = Math.sqrt(dx * dx + dy * dy)

            if (j === element) continue
            if (dist <= diameter && dist > 0) {
                let nx = dx / dist; //normal vectors
                let ny = dy / dist;

                let overlap = diameter - dist; //check how much they overlap
                element.x -= nx * overlap / 2;
                element.y -= ny * overlap / 2;
                j.x += nx * overlap / 2;
                j.y += ny * overlap / 2;

                let tx = -ny //tangent
                let ty = nx

                let rvx = j.vx - element.vx;
                let rvy = j.vy - element.vy;

                let vn = rvx * nx + rvy * ny;

                if (vn >= 0) continue;

                element.vx += vn * nx;
                element.vy += vn * ny;

                j.vx -= vn * nx;
                j.vy -= vn * ny;
            }
        }
    }
}

// For Gas    => updatematter(i, gas,    state, 0,   { attractiveCoff: 0, relativeSlowing: 1,    retardation: 1,   maxForce: 1 })
// For Liquid => updatematter(i, liquid, state, 0.1, { attractiveCoff: 0.05, relativeSlowing: 0.99, retardation: 0.9, maxForce: 1 })
// For Solid  => updatematter(i, solid,  state, 0,   { attractiveCoff: 3, relativeSlowing: 0.9,  retardation: 0.9, maxForce: Infinity })

/**
 * Updates the matter and their reactions based on the Lennard-Jones Potential and Retards movement
 * @param {Object} element Runs on each particle independantly
 * @param {Object[]} matter Particles Array
 * @param {state} state State of Simulation
 * @param {number} [gravity] Specific Gravity
 * @param {Object} [param4] Object of {attractiveCoff, relativeSlowing, retardation, maxForce}
 */
function updatematter(element, matter, state, gravity = state.gravity, { attractiveCoff, relativeSlowing, retardation, maxForce } = state.matter) {
    state.matter = { attractiveCoff, relativeSlowing, retardation, maxForce }

    //gravity
    state.gravity = gravity
    element.vy += state.gravity

    //attraction by Lennard-Jones Potential
    let E = state.matter.attractiveCoff; //Depth of potential well so attraction
    let s = (state.diameter * 1.25) / Math.pow(2, 1 / 6);
    let equilibriumDistance = Math.pow((2 * (s ** 6)), 1 / 6)
    let distance_cutoff_sq = (2.5 * s) ** 2
    for (let j of matter) {
        let dx = j.x - element.x;
        let dy = j.y - element.y;
        let distance_sq = dx * dx + dy * dy;
        if (distance_sq === 0 || distance_sq > distance_cutoff_sq || j === element) {
            continue
        }
        let distance_clamp_sq = Math.max(distance_sq, (s ** 2))
        let force = 24 * E * (2 * (s * s / distance_clamp_sq) ** 6 - (s * s / distance_clamp_sq) ** 3) / distance_clamp_sq
        const distance = Math.sqrt(distance_sq)
        if (Math.abs(force * distance) > state.matter.maxForce) force = Math.sign(force) * state.matter.maxForce / distance

        element.vx -= force * dx
        element.vy -= force * dy
    }

    const relative_energy = Math.pow(2, 1 / 6) * s
    let sum_dy = 0
    let sum_dx = 0
    let neighborCount = 0
    let slowing = (1 - state.matter.relativeSlowing)
    for (let j of matter) {
        if (j === element) continue
        const dx = j.x - element.x
        const dy = j.y - element.y
        if (dx * dx + dy * dy < (1.5 * relative_energy) ** 2) {
            sum_dx += (j.oldVx - element.oldVx) * slowing
            sum_dy += (j.oldVy - element.oldVy) * slowing
            neighborCount++
        }
    }
    if (neighborCount > 0) {
        element.vx += (sum_dx / neighborCount) * slowing
        element.vy += (sum_dy / neighborCount) * slowing
    }

    //energy loss
    element.vx *= state.matter.retardation;
    element.vy *= state.matter.retardation;
}

function recordHistory(history, state, state_pressure, state_temperature, state_volume, path_work, path_heat_exchange, state_entropy) {
    let e = new entry()
    e.timer = millis()
    e.pressure = state_pressure.latest
    e.temperature = state_temperature.latest
    e.volume = state_volume.latest
    e.work = path_work.latest
    e.heat_exchange = path_heat_exchange.latest
    history.push(e)
    while (history.length > 0 && e.timer - history[0].timer > state.contextTimer) {
        history.shift()
    }
}

// Pressure, Volume, Temp Changers and Functions

/**
 * How is Pressure Defined?
 * => Pressure is defined as the impulse of all the iteractions of the particles with the wall (force) divided by the perimeter.
 * 
 * How is Temperature Defined?
 * => Temperature is defined as the average Kinetic Energy of all the particles.
 * 
 * How is Volume Defined? 
 * => As the Area taken by the particles with respect to their Kinetic energy
 */

/**
 * latest => Most recent value
 * target => Value to reach
 * iteration_limit => number of iterations that is to be counted for averages
 * freedom => if "fixed" => value is fixed
 *            if "set" => value is set by target
 *            if "variable" => value is set by matter or particles array
 * data_store => stores data essential for average calculations
 */

/**
 * Pressure state
 * @property {number} latest - Current value
 * @property {number} target - Goal value
 * @property {number} iteration_limit - Frames averaged
 * @property {"fixed"|"set"|"variable"} freedom - Control mode
 * @property {{pressure_history: number[]}} data_store - Stored history
 */
class state_pressure {
    latest = 0;
    target = 0;
    iteration_limit = 0;
    freedom = "fixed";
    data_store = { pressure_history: [] };
}

/**
 * Sets up Pressure State
 * @property {number} iteration_limit - Frames averaged
 * @property {"fixed"|"set"|"variable"} freedom - Control mode
 * @returns - State array of Pressure
 */
function newStatePressure(iteration_limit, freedom) {
    return Object.assign(new state_pressure, { iteration_limit, freedom })
}

/**
 * Temperature state
 * @property {number} latest - Current value
 * @property {number} readout - Readout
 * @property {number} target - Goal value
 * @property {number} iteration_limit - Frames averaged
 * @property {"fixed"|"set"|"variable"} freedom - Control mode
 * @property {{temperature_history: [], strength_tempChange: 0, strength_bgTempChange: 0}} data_store - Stored history, Temp Change force
 */
class state_temperature {
    latest = 0;
    readout = 0;
    target = 0;
    iteration_limit = 0;
    freedom = "fixed";
    data_store = { temperature_history: [], strength_tempChange: 0, strength_bgTempChange: 0 };
}

/**
 * Sets up Temperature State
 * @property {number} iteration_limit - Frames averaged
 * @property {"fixed"|"set"|"variable"} freedom - Control mode
 * @param {number} strength_tempChange - Max Temperature change
 * @param {number} strength_bgTempChange - Intensity of BG colour changes
 * @returns - State array of Temperature
 */
function newStateTemperature(iteration_limit, freedom, strength_tempChange, strength_bgTempChange) {
    return Object.assign(new state_temperature, { iteration_limit, freedom, data_store: { temperature_history: [], strength_tempChange, strength_bgTempChange } })
}

/**
 * Volume state
 * @property {number} latest - Current value
 * @property {number} target - Goal value
 * @property {number} iteration_limit - Frames averaged
 * @property {"fixed"|"set"|"variable"} freedom - Control mode
 * @property {Object} data_store - Piston data
 */
class state_volume {
    latest = 0;
    target = 0;
    iteration_limit = 0;
    freedom = "fixed";
    data_store = { volume_history: [] };
}

/**
 * Sets up Volume State
 * @property {number} iteration_limit - Frames averaged
 * @property {"fixed"|"set"|"variable"} freedom - Control mode
 * @returns - State array of Volume
 */
function newStateVolume(iteration_limit, freedom) {
    return Object.assign(new state_volume, { iteration_limit, freedom, data_store: { volume_history: [] } })
}

/**
 * Piston Object
 * @property {number} history - History of motion of Piston
 * @property {number} velocity - Velocity of Piston
 * @property {number} mass - Mass of Piston
 * @property {number} external_force - External force applied to Piston
 * @property {number} impulse - Total impulse of a piston
 * @property {number} frame_impulse - Per frame impulse
 * @property {number} impulse_hist - History of impulse
 */
class object_piston {
    history = [];
    velocity = 0;
    mass = 0;
    external_force = 0;
    impulse = 0;
    frame_impulse = 0;
    impulse_hist = [];
}

/**
 * Defines Piston forces
 * @param {number} piston_mass - Mass of Piston
 * @param {number} external_force - External force applied to Piston
 * @returns State of Piston
 */
function newPiston(piston_mass, external_force) {
    return Object.assign(new object_piston, { mass: piston_mass, external_force: external_force })
}

function updatePressure(particles, state, state_pressure, border, piston) {
    const [wallposX, wallposY, wall0X, wall0Y] = border;
    const lc = state_pressure.data_store
    let force, perimeter, sum

    if (state_pressure.freedom === "fixed") { // Isobaric Process
        sum = 0
        for (const f of piston.impulse_hist) {
            sum += f
        }
        state_pressure.latest = piston.impulse_hist.length ? sum / piston.impulse_hist.length / (wallposX - wall0X) : 0

        lc.steps = (lc.steps || 0) + 1
        if (lc.steps > 5 * state_pressure.iteration_limit) {      // ~300 steps warm-up
            if (!state_pressure.target) state_pressure.target = state_pressure.latest
            piston.external_force = state_pressure.target * (wallposX - wall0X)
        } else {
            piston.external_force = null
        }
    }
    if (state_pressure.freedom === "set") { // Processes where Pressure is controlled (never)

    }
    if (state_pressure.freedom === "variable") { // All other Processes
        force = 0
        for (let i of particles) {
            force += (i.x + i.vx + state.diameter / 2 > wallposX) ? (2 * Math.abs(i.vx)) : 0
            force += (i.x + i.vx - state.diameter / 2 < wall0X) ? (2 * Math.abs(i.vx)) : 0
            force += (i.y + i.vy + state.diameter / 2 > wallposY) ? (2 * Math.abs(i.vy)) : 0
            force += (i.y + i.vy - state.diameter / 2 < wall0Y) ? (2 * Math.abs(i.vy)) : 0
        }
        perimeter = 2 * (wallposX - wall0X) + 2 * (wallposY - wall0Y)
        lc.pressure_history.push(force / perimeter)

        if (lc.pressure_history.length > state_pressure.iteration_limit) {
            lc.pressure_history.shift()
        }
        sum = 0
        for (let i = 0; i < lc.pressure_history.length; i++) {
            sum += lc.pressure_history[i]
        }
        state_pressure.latest = sum / lc.pressure_history.length
    }
}

function updateTemperature(particles, state, state_temperature, border) {
    const [wallposX, wallposY, wall0X, wall0Y] = border;
    let lc = state_temperature.data_store
    if (state_temperature.freedom === "fixed") { // Isothermal Process
        let ke = 0
        for (const p of particles) ke += (p.vx * p.vx + p.vy * p.vy) / 2
        const temp_now = Math.max(ke / particles.length, 1e-6)

        if (!state_temperature.target) state_temperature.target = temp_now

        const scale = 1 + lc.strength_tempChange * (Math.sqrt(state_temperature.target / temp_now) - 1)
        for (const p of particles) {
            p.vx *= scale
            p.vy *= scale
        }

        state_temperature.latest = temp_now
        lc.temperature_history.push(temp_now)
        if (lc.temperature_history.length > state_temperature.iteration_limit + 1) {
            lc.temperature_history.shift()
        }
    }
    if (state_temperature.freedom === "set") { // Processes where Temperature is controlled
        let ke = 0
        for (const p of particles) ke += (p.vx * p.vx + p.vy * p.vy) / 2

        const temp_now = Math.max(ke / particles.length, 1e-6)
        const scale = 1 + lc.strength_tempChange * (Math.sqrt(state_temperature.target / temp_now) - 1)

        for (const p of particles) {
            p.vx *= scale
            p.vy *= scale
        }
        state_temperature.latest = temp_now

        // temperature history
        lc.temperature_history.push(state_temperature.latest)
        if (lc.temperature_history.length > state_temperature.iteration_limit + 1) {
            lc.temperature_history.shift()
        }
    }
    if (state_temperature.freedom === "variable") { // All other Processes
        let ke = 0
        for (const p of particles) ke += (p.vx * p.vx + p.vy * p.vy) / 2
        const temp_now = Math.max(ke / particles.length, 1e-6)
        state_temperature.latest = temp_now

        // temperature history
        lc.temperature_history.push(state_temperature.latest)
        if (lc.temperature_history.length > state_temperature.iteration_limit + 1) {
            lc.temperature_history.shift()
        }
    }
}

function bgTempChange(particles, state_temperature) {
    let ke = 0, old_ke = 0, temp_now, temp_old
    let strength = state_temperature.data_store.strength_bgTempChange
    for (const p of particles) ke += (p.vx * p.vx + p.vy * p.vy) / 2
    temp_now = Math.max(ke / particles.length, 1e-6)
    for (const p of particles) old_ke += (p.oldVx * p.oldVx + p.oldVy * p.oldVy) / 2
    temp_old = Math.max(old_ke / particles.length, 1e-6)

    let temp_diff = Math.abs(temp_now - temp_old)
    let heating = ((temp_now - temp_old) > 0) ? true : false
    let baseColor = [167, 167, 167]

    const change = 88 * Math.tanh(strength * temp_diff / temp_old)
    baseColor = (heating === true) ? [167 + change, 167, 167] : [167, 167, 167 + change]

    return baseColor
}

function updateVolume(particles, state, state_volume, border, piston) {
    let [wallposX, wallposY, wall0X, wall0Y] = border;
    const oldY = wall0Y
    let vh = state_volume.data_store.volume_history // local
    let vol = (wallposX - wall0X) * (wallposY - wall0Y)
    let dif, limitMotion, AvgImpulse, n

    if (state_volume.freedom === "fixed") { // Isochoric Process
        state_volume.latest = vol
        piston.velocity = 0
        piston.frame_impulse = 0
    }
    if (state_volume.freedom === "set") { // Processes where Volume is controlled

        // setting volume
        dif = (state_volume.target - vol)

        let v2 = 0
        for (const q of particles) v2 += q.vx * q.vx + q.vy * q.vy
        const vrms = Math.sqrt(v2 / particles.length)
        limitMotion = (wallposX - wall0X) * 0.5 * vrms

        dif = Math.max(-limitMotion, Math.min(limitMotion, dif))
        wall0Y = wallposY - (vol + dif) / (wallposX - wall0X)
        wall0Y = Math.max(0, Math.min(wallposY - 2 * state.diameter, wall0Y))
        border[3] = wall0Y
        state_volume.latest = vol + dif

        // volume history
        vh.push(state_volume.latest)
        if (vh.length > state_volume.iteration_limit + 1) { vh.shift() }

        // pistion velocity
        piston.history.push(wall0Y)
        if (piston.history.length > state_volume.iteration_limit + 1) { piston.history.shift() }
        n = piston.history.length - 1
        piston.velocity = wall0Y - oldY
        piston.impulse_hist.push(piston.frame_impulse)
        if (piston.impulse_hist.length > state_volume.iteration_limit) { piston.impulse_hist.shift() }
        piston.frame_impulse = 0
    }
    if (state_volume.freedom === "variable") { // All other Processes

        // piston movement
        /// impluse on piston
        piston.impulse_hist.push(piston.frame_impulse)
        piston.frame_impulse = 0

        if (piston.impulse_hist.length > state_volume.iteration_limit) { piston.impulse_hist.shift() }
        let sum_pressure = 0
        for (let i = 0; i < piston.impulse_hist.length; i++) {
            sum_pressure += piston.impulse_hist[i]
        }
        AvgImpulse = sum_pressure / piston.impulse_hist.length

        // motion of piston
        const F = piston.external_force ?? AvgImpulse
        piston.velocity += (F - AvgImpulse) / piston.mass
        if (piston.external_force == null) piston.velocity = 0
        piston.velocity = Math.max(-state.diameter, Math.min(state.diameter, piston.velocity))

        // setting volume
        wall0Y += piston.velocity
        wall0Y = Math.max(0, Math.min(wallposY - 2 * state.diameter, wall0Y))
        piston.velocity = wall0Y - oldY
        border[3] = wall0Y
        state_volume.latest = (wallposX - wall0X) * (wallposY - wall0Y)

        // volume history
        vh.push(state_volume.latest)
        if (vh.length > state_volume.iteration_limit + 1) { vh.shift() }
    }
}

function drawPiston(p, state, border) {
    let [wallposX, wallposY, wall0X, wall0Y] = border;
    const thickness = 8;
    p.noStroke();
    p.fill('#B7410E');
    if (wall0Y > 0) p.rect(0, wall0Y - thickness, state.canvasSize, thickness)
}

// Path Fuctions

/**
 * How is Work Defined?
 * => Work is defined as the work done on the gas BY its surroundings, equal to the -∫PdV (or equivalently, the force exerted by the gas on the piston times the piston's displacement).
 * 
 * How is Heat Exhange Defined?
 * => Heat Exchange is defined as the net heat energy transferred INTO the gas across its boundary (positive = heating), measured via  the thermostat's velocity rescaling.
 * 
 * How is Entropy Defined?
 * => Entropy is the relative state of disorder in a system. We define its rate of change as dS/dt = (dQ/dt) / T — the rate of heat exchange divided by absolute temperature.
 * 
 * Why is this needed?
 * => This is needed to explain the first, second and third thermodynamic laws.
 * => First Law - Δ(Internal Energy) = Heat Exchange + Work
 * => Second Law - Δ(Entropy) = ∫ (Heat Exchange / Temperature) dt
 * => Third Law - Δ(Entropy) = Entropy @ t - Entropy @ 0K = ∫(n c dT)/T
 */

/**
 * latest => Most recent value
 * target => Value to reach
 * iteration_limit => number of iterations that is to be counted for averages
 * freedom => if "macroscopic" => value is set state fuctions
 *            if "microscopic" => value is set internal calculations
 * degree => if "overall"  => average function from local state
 *           if "fine"     => average pressure but integrated volume from local state
 *           if "complete" => integration form local state
 * data_store => stores data essential for average calculations
 */

/**
 * Work path
 * @property {number} latest - Current value
 * @property {number} target - Goal value
 * @property {number} iteration_limit - Frames averaged
 * @property {"macroscopic"|"microscopic"} freedom - Control mode
 * @property {"overall"|"fine"|"complete"} degree - Degree of precision
 * @property {Object} data_store - Frame Work
 */
class path_work {
    latest = 0;
    target = 0;
    iteration_limit = 0;
    freedom = "macroscopic";
    degree = "overall";
    data_store = { frame_dW: 0 };
}
/**
 * Sets up Work Path
 * @param {"macroscopic"|"microscopic"} freedom - Control mode 
 * @param {"overall"|"fine"|"complete"} degree - Degree of precision 
 * @returns 
 */
function newPathWork(freedom, degree) {
    return Object.assign(new path_work, { freedom, degree })
}

/**
 * Heat Exchange path
 * @property {number} latest - Current value
 * @property {number} target - Goal value
 * @property {number} iteration_limit - Frames averaged
 * @property {"macroscopic"|"microscopic"} freedom - Control mode
 * @property {"overall"|"fine"|"complete"} - Degree of precision
 * @property {Object} data_store - dQ Calculations
 */
class path_heat_exchange {
    latest = 0;
    target = 0;
    iteration_limit = 0;
    freedom = "macroscopic";
    degree = "overall";
    data_store = { thermostat_dQ: 0, rebound_dQ: 0 };
}
function newPathHeatExchange() {
    return new path_heat_exchange
}
// class state_entropy {   Defunct for now.
//     latest = 0;
//     target = 0;
//     iteration_limit = 0;
//     freedom = "fixed";
//     data_store = {};
// }

function update_work(state, path_work, history, state_pressure, state_temperature, state_volume, border, piston) {
    let [wallposX, wallposY, wall0X, wall0Y] = border;
    let lc = path_work.data_store
    let P, dV, work, n

    function avgPistonForce() {
        let sum = 0
        for (let i of piston.impulse_hist) sum += i
        return piston.impulse_hist.length > 0 ? sum / piston.impulse_hist.length : 0
    }

    if (path_work.freedom === "macroscopic" && path_work.degree === "overall") {
        P = avgPistonForce() / (wallposX - wall0X)
        dV = state_volume.latest - state_volume.data_store.volume_history[0]
        path_work.latest = -(P * dV)
    }
    if (path_work.freedom === "macroscopic" && path_work.degree === "fine") {
        work = 0
        n = Math.min(state_volume.data_store.volume_history.length, piston.impulse_hist.length)
        P = avgPistonForce() / (wallposX - wall0X)
        for (let i = 1; i < n; i++) {
            dV = state_volume.data_store.volume_history[i] - state_volume.data_store.volume_history[i - 1]
            work -= (P * dV)
        }
        path_work.latest = work
    }
    if (path_work.freedom === "macroscopic" && path_work.degree === "complete") {
        work = 0
        n = Math.min(state_volume.data_store.volume_history.length, piston.impulse_hist.length)
        for (let i = 1; i < n; i++) {
            P = piston.impulse_hist[i] / (wallposX - wall0X)
            dV = state_volume.data_store.volume_history[i] - state_volume.data_store.volume_history[i - 1]
            work -= (P * dV)
        }
        path_work.latest = work
    }
    if (path_work.freedom === "microscopic" && path_work.degree === "overall") {
        path_work.latest = path_work.data_store.frame_dW || 0
        path_work.data_store.frame_dW = 0
    }
}

function update_heat_exchange(state, path_heat_exchange, history, state_pressure, state_temperature, state_volume, border) {
    let [wallposX, wallposY, wall0X, wall0Y] = border;
    let lc = path_heat_exchange.data_store
    let hist, n, Q = 0

    if (state_temperature.freedom === "set") {
        hist = state_temperature.data_store.temperature_history
        n = hist.length
        if (n >= 2) {
            lc.thermostat_dQ = (lc.thermostat_dQ || 0) + state.nballs * (hist[n - 1] - hist[n - 2])
        }
    }

    if ((path_heat_exchange.freedom === "macroscopic" || path_heat_exchange.freedom === "microscopic") && path_heat_exchange.degree === "overall") {
        Q += lc.thermostat_dQ || 0
        Q += lc.rebound_dQ || 0
        path_heat_exchange.latest = Q
        lc.thermostat_dQ = 0
        lc.rebound_dQ = 0
    }
}

// Mouse interaction functions

function attractMouse(element, mouseX, mouseY, attractForce, attractDistance, maxAttraction = 25) {
    let dx = mouseX - element.x;
    let dy = mouseY - element.y;
    let distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > 0 && (attractForce > 0 ? distance < attractDistance : distance > attractDistance)) {
        let angle = Math.atan2(dy, dx);
        let force = attractForce / Math.max((distance * distance), maxAttraction);
        element.vx += force * Math.cos(angle);
        element.vy += force * Math.sin(angle);
    }
}

function mouseInteract(element, mouseX, mouseY, state) {
    let dx = element.x - mouseX
    let dy = element.y - mouseY
    let distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < state.diameter) {
        return true
    }
    else {
        return false
    }
}

function drawVector(p, x1, y1, x2, y2) {
    const dx = x1 - x2
    const dy = y1 - y2
    const distance = Math.sqrt(dx ** 2 + dy ** 2)
    const cos_theta = dx / distance
    const sine_theta = dy / distance

    const arrow_x = (x2 + 5 * x1) / 6
    const arrow_y = (y2 + 5 * y1) / 6
    const r = (distance / 10)
    const arrow_x1 = arrow_x + r * -sine_theta
    const arrow_x2 = arrow_x - r * -sine_theta
    const arrow_y1 = arrow_y + r * cos_theta
    const arrow_y2 = arrow_y - r * cos_theta

    p.fill("#000000");
    p.triangle(x1, y1, arrow_x1, arrow_y1, arrow_x2, arrow_y2)
    p.strokeWeight(r / 5)
    p.line(x1, y1, x2, y2)
}

function applyForce(element, state, mouseX, mouseY, { forceMultiplier, maxForce } = state.forceVector) {
    state.forceVector = { forceMultiplier, maxForce }
    let dx = mouseX - element.x
    let dy = mouseY - element.y
    let distance = Math.sqrt(dx * dx + dy * dy);
    if (distance >= state.diameter / 2) {
        let angle = Math.atan2(dy, dx);
        let force = Math.min(state.forceVector.forceMultiplier * distance, state.forceVector.maxForce);
        element.vx += force * Math.cos(angle);
        element.vy += force * Math.sin(angle);
    }
}

// UI handler
function newSlider(state, sliderDiv, readoutDiv, sliderMin, sliderMax, scale, unit) {
    let temp_slider = document.getElementById(sliderDiv)
    let temp_readout = document.getElementById(readoutDiv)

    temp_slider.min = sliderMin
    temp_slider.max = sliderMax
    temp_slider.step = 'any'
    temp_slider.value = (sliderMin + sliderMax) / 2

    function sync() {
        state.target = temp_slider.value
        temp_readout.textContent = Math.round(temp_slider.value * scale) + unit
    }
    sync()

    temp_slider.addEventListener('input', sync)

    return { slider: temp_slider, readout: temp_readout }
}

function newReadout(readoutDiv, scale, unit, updateIntervalMs = 200) {
    return {
        div: document.getElementById(readoutDiv),
        scale: scale,
        unit: unit,
        lastUpdate: 0,
        updateIntervalMs: updateIntervalMs
    }
}
function sync(state, readout) {
    const now = performance.now()
    if (now - readout.lastUpdate < readout.updateIntervalMs) return
    readout.lastUpdate = now
    readout.div.textContent = Math.round(state.latest * readout.scale) + readout.unit
}

// Graph UI Handlers
class graph {
    div = " ";
    design = {
        x: [],
        y: [],
        type: 'scatter',
        mode: 'markers',
        marker: { color: '#B7410E' }
    };
    labels = {
        title: "",
        xaxis: { title: "" },
        yaxis: { title: "" }
    };
    trigger = {
        wait: 0,
        samples: 0,
        steady: 0,
        xSum: 0,
        ySum: 0,
        lastTarget: null
    }
}

/**
 * Run this to initalize new graph
 * @param {String} div Name of div
 * @param {String} title Name of Graph
 * @param {String} xTitle Label of X axis
 * @param {String} yTitle Label of Y axis 
 * @param {Number} wait Wait period for state to settle
 * @param {Number} samples Sample steps for Average
 * @returns Complete Graph Array
 */
function newGraph(div, title, xTitle, yTitle, wait, samples) {
    let temp = new graph
    temp.div = div
    temp.labels.title = title
    temp.labels.xaxis.title = xTitle
    temp.labels.yaxis.title = yTitle
    temp.trigger.wait = wait
    temp.trigger.samples = samples
    return temp
}

/**
 * Run this in p.draw to update graph with trend
 * @param {graph} graph State of Graph
 * @param {state} control Slider fuction
 * @param {state} state_x State fuction of x axis
 * @param {state} state_y State fuction of y axis
 * @param {Number} state_xScale Scaling metric
 * @param {Number} state_yScale Scaling metric
 */
function updateGraph(graph, control, state_x, state_y, state_xScale = 1, state_yScale = 1) {
    let tg = graph.trigger
    tg.Frames++

    if (control.target !== tg.lastTarget) {
        tg.lastTarget = control.target
        tg.steady = 0
        tg.xSum = 0
        tg.ySum = 0
    }
    tg.steady++

    if (tg.steady > tg.wait && tg.steady <= tg.wait + tg.samples) {
        tg.xSum += state_x.latest * state_xScale
        tg.ySum += state_y.latest * state_yScale
    }
    if (tg.steady === tg.wait + tg.samples) {
        Plotly.extendTraces(graph.div, { x: [[tg.xSum / tg.samples]], y: [[tg.ySum / tg.samples]] }, [0], 200)
        drawTrend(graph.div)
    }
}
function drawTrend(graphDiv) {
    const gd = document.getElementById(graphDiv)
    const xs = gd.data[0].x, ys = gd.data[0].y

    let lx, ly
    let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, min = Infinity, max = -Infinity
    for (let i = 0; i < xs.length; i++) {
        const x = Number(xs[i]), y = Number(ys[i])
        if (!(x > 0 && y > 0)) continue
        lx = Math.log(x)
        ly = Math.log(y)
        n++; sx += lx; sy += ly; sxx += lx * lx; sxy += lx * ly
        min = Math.min(min, x)
        max = Math.max(max, x)
    }
    if (n < 2 || max - min < 0.05 * max) return

    const b = (n * sxy - sx * sy) / (n * sxx - sx * sx)
    const a = Math.exp((sy - b * sx) / n)

    const x = [], y = []
    for (let i = 0; i <= 50; i++) {
        const v = min + (i / 50) * (max - min)
        x.push(v)
        y.push(a * v ** b)
    }

    if (gd.data.length > 1) Plotly.deleteTraces(gd, 1)
    Plotly.addTraces(gd, {
        x, y,
        type: 'scatter',
        mode: 'lines',
        line: { color: '#9c2f00', dash: 'dash' },
        name: `Trend`
    })
}