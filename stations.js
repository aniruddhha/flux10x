// Add a station with a local URL. Capabilities are optional.
// Each group contains a heading followed by the points shown when expanded.
window.stations = [
  {
    model: "robot", title: "AX-6 Robot", heading: ["AX-6", "Robotic Arm"],
    description: "Connect robot controllers and PLCs to see where each cycle loses time, from gripper retries to conveyor waits.",
    url: "robot/index.html",
    capabilities: {
      title: "Industrial robotics",
      question: "Is the robot moving slowly or waiting for the next part?",
      groups: [
        ["Cycle time & bottlenecks",
          "Separate robot motion, gripper dwell and time spent waiting for PLC signals.",
          "Compare cycle times by program, shift and part number.",
          "Find repeat stops caused by missed picks or delayed part arrival."],
        ["PLC & robot integration",
          "Collect joint positions, program steps, alarm codes and controller states.",
          "Match PLC events such as part ready and clamp closed to the robot’s motion sequence."],
        ["Digital twin",
          "Replay recorded joint positions in a 3D model to review a stalled cycle.",
          "Compare alternative pick points and motion paths before a physical trial."],
        ["Predictive maintenance",
          "Track axis torque, motor current and temperature during comparable moves.",
          "Flag rising loads or repeated gripper faults for maintenance review."],
        ["Production dashboards",
          "Compare planned and actual cycles per hour across cells.",
          "Rank downtime by fault code and minutes lost per shift."]
      ]
    }
  },
  {
    model: "vision", title: "Machine Vision", heading: ["Machine", "Vision"],
    description: "Catch missing parts, incorrect assembly and surface defects. Trace every rejection to its inspection image.",
    url: "vision/index.html",
    capabilities: {
      title: "Machine vision",
      question: "Did the defect rate rise, or did the camera start rejecting good parts?",
      groups: [
        ["Defect detection",
          "Check for missing fasteners, reversed components and incomplete assemblies.",
          "Locate scratches, burrs and surface damage against part-specific criteria.",
          "Measure gaps and alignment with calibrated cameras."],
        ["Inspection accuracy",
          "Compare camera decisions with manually verified samples.",
          "Review false rejects and missed defects before changing acceptance thresholds."],
        ["PLC & reject handling",
          "Synchronize camera triggers with the part sensor and conveyor position.",
          "Send pass or fail decisions to the PLC and confirm rejected parts reach the bin."],
        ["Traceability & dashboards",
          "Link serial numbers, barcodes and inspection images to each result.",
          "Track first-pass yield and rank defects by product, line and shift."],
        ["Camera & lighting health",
          "Monitor image brightness, focus drift and missed triggers.",
          "Flag deteriorating inspection conditions for lens, lighting or mounting checks."]
      ]
    }
  },
  {
    model: "cnc", title: "CNC Milling", heading: ["CNC", "Milling"],
    description: "Separate spindle-on time from actual cutting time. Find lost minutes in air cuts, tool changes and setup.",
    url: "cnc/index.html",
    capabilities: {
      title: "CNC machining",
      question: "The spindle ran for eight hours. How much of that time was spent cutting?",
      groups: [
        ["Spindle time & productivity",
          "Estimate cutting time using program blocks, feed and spindle load.",
          "Separate air cuts, rapid moves, tool changes and feed holds.",
          "Compare cycle time by NC program, operation and part number."],
        ["Spindle health & maintenance",
          "Trend vibration, temperature and load at comparable speeds.",
          "Flag abnormal patterns for bearing or lubrication checks."],
        ["Tool life & wear",
          "Track cutting minutes and parts produced per tool edge.",
          "Compare spindle load and feed overrides with tool changes and scrap events."],
        ["Setup & machine integration",
          "Collect spindle RPM, feed rate, overrides and alarms from the CNC controller.",
          "Measure changeover from the last good part to the first good part of the next job."],
        ["Energy & production dashboards",
          "Compare energy per good part across machines and programs.",
          "Track OEE, good-part counts and recurring stops by shift."]
      ]
    }
  },
  {
    model: "plc", title: "PLC Panel", heading: ["PLC", "Control Panel"],
    description: "Follow a cooling pump from start command to shutdown. Trace the first alarm back to the instrument that triggered it.",
    url: "plc/index.html",
    capabilities: {
      title: "PLC & instrumentation",
      question: "Which signal stopped the line first?",
      groups: [
        ["Alarm history", "Record the first trip and the events that followed it.", "Separate a blocked outlet from a low tank level or a lost sensor signal."],
        ["Field instruments", "Trend pressure, flow, level and temperature alongside the pump command.", "Flag invalid sensor readings separately from real process changes."],
        ["Drives & energy", "Compare drive frequency, motor current and delivered flow.", "Identify pumps drawing power while delivering little flow."],
        ["PLC connectivity", "Map controller tags to equipment and production orders.", "Share time-stamped events with SCADA, maintenance and plant dashboards."]
      ]
    }
  }
];
