# Gas-Explained-Visually

This project to to help explain the different gaseous laws and their relations in an interactive an visual way.

## Table of Contents

- [Features](#features)
- [Usage](#usage)
- [Screenshots](#screenshots)
- [FAQ](#faq)
- [License](#license)
- [Acknowlegements](#acknowlegements)

## Features

### Home

- Why I'm making this project
- Links for each page.
- Forever a WIP

### 404 Page

- See if you can find it!

### Volume

- A soft body solid sim that is draggable + Maths (Check Desmos!)
- An interactive liquid sim that has variable container width
- An interactive gas sim with variable container size

### Pressure

- 3D cube simulation
- Pressure graph + Gas Sim
- Gas Simuation (Colour coded for each wall)

### Temperature

- Brownian Motion of temperature sim
- Kinetic Energy Sim
- Explaining how future temperature simulations will work

### Combined Gas Laws:-

- Boyle's law the realtion between Pressure and Volume
  - Pressure vs Volume Graph
- Charles's law the realtion between Temperature and Volume
  - Temperature vs Volume Graph
- Gay-Lussac's law the realtion between Temperature and Pressure
  - Temperature vs Pressure Graph

### Physics Engine

- Update Matter, uses [Lennard-Jones Potential](https://www.sciencedirect.com/topics/pharmacology-toxicology-and-pharmaceutical-science/lennard-jones-potential) the to completly revamp attraction between the particles and also to replicate liquid, gases and solid. ![Desmos graph of how this works!](https://www.desmos.com/calculator/0umqgghqjf)
- updatematter(element, matter, state, gravity, { attractiveCoff, relativeSlowing, retardation, maxForce })
  - For Gas    => updatematter(i, gas,    state, 0,   { attractiveCoff: 0, relativeSlowing: 1,    retardation: 1,   maxForce: 1 })
  - For Liquid => updatematter(i, liquid, state, 0.1, { attractiveCoff: 0.05, relativeSlowing: 0.99, retardation: 0.9, maxForce: 1 })
  - For Solid  => updatematter(i, solid,  state, 0,   { attractiveCoff: 3, relativeSlowing: 0.9,  retardation: 0.9, maxForce: Infinity })
- random_motion & thermostat uses [Brownian motion of Multiple particle](https://paleodyn.uni-bremen.de/study/Dyn2/dyn2script_SCM.pdf) to calculate Brownian Motion and their temperatures!
- Plunger Mechanics => Fuction uses  updatePlunger and initPlunger to make an object inline with thermodynamic processes like Isothermal expansion.
- Right now, there is more to come! But, as of now these are the scientific principals I have used.

### Coding with my Engine

The code is formatted and you can code by yourself and make your own simulations!

#### State functions

latest => Most recent value
target => Value to reach
iteration_limit => number of iterations that is to be counted for averages
freedom => if "fixed" => value is fixed
           if "set" => value is set by target
           if "variable" => value is set by matter or particles array
data_store => stores data essential for average calculations

``` javascript
class state_pressure {
    latest = 0;
    target = 0;
    iteration_limit = 0;
    freedom = "fixed";
    data_store = { pressure_history: [] };
}
```

``` javascript
class state_temperature {
    latest = 0;
    readout = 0;
    target = 0;
    iteration_limit = 0;
    freedom = "fixed";
    data_store = { temperature_history: [], strength_tempChange: 0 };
}
```

``` javascript
class state_volume {
    latest = 0;
    target = 0;
    iteration_limit = 0;
    freedom = "fixed";
    data_store = {volume_history: [], piston_history: [], piston_velocity: 0, piston_mass: 0, external_Force: 0, piston_impulse_hist: [], frame_impulse: 0 };
}
```

#### UI Handlers

- New class! graph { div = " "; design = { x: [], y: [], type: 'scatter', mode: 'markers', marker: { color: '#B7410E' }};
    labels = { title: "", xaxis: { title: "" }, yaxis: { title: "" }};
    trigger = { trigger: false, minFrames: 0, Frames: 0,}
}

- To initizalize a new graph use newGraph(div, title, xTitle, yTitle, minFrames) {

- This is to update a graph once trigger is fulfilled and every FrameCounter Frames updateGraph(graph, state_x, state_y, state_xScale = 1, state_yScale = 1)  P.S. This will also draw a trend

- Draws the trend by using the fuction x = a*y**b and using log fuctions for normalization function drawTrend(graphDiv)

## Usage

[Click Me!](https://pratyush-m-code.github.io/Gas-Explained-Visually/)

## Screenshots

![Screenshot](https://pratyush-m-code.github.io/Gas-Explained-Visually/shared/assets/Demo_screenshot.png)

## FAQ

### When will this be finished?

This year is the deadline I have set for myself, but who knows (I sure don't!)

### Why so bland?

It's mainly for teachers and students and is a fun explantory. We do not need more attention seeking slop in this world.

### How is Pressure Defined?

Pressure is defined as the impulse of all the iteractions of the particles with the wall (force) divided by the perimeter.

### How is Temperature Defined?

Temperature is defined as the average Kinetic Energy of all the particles.

### How is Volume Defined?

As the Area taken by the particles with respect to their Kinetic energy

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowlegements

- [p5.js docs](https://p5js.org/) Caus you can never find the thing you want to when to need to
- [W3 Schools](<https://www.w3schools.com/>) Who doesn't use W3 schools?
- [Youtube](https://www.youtube.com/) Random tutorials
- [Lennard-Jones Potential](https://www.sciencedirect.com/topics/pharmacology-toxicology-and-pharmaceutical-science/lennard-jones-potential) For understanding the formula and logic for solid interaction of attraction.
- [Brownian motion of Multiple particle](https://paleodyn.uni-bremen.de/study/Dyn2/dyn2script_SCM.pdf) For the thermostat code and understanding of Brownian Motion.
- [Libre Chemistry Texts](https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.07%3A_Avogadro's_Law)

---

Made with ❤ by [Pratyush-m-code](https://github.com/Pratyush-m-code)
