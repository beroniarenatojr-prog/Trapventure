// ============================================
// TRAPVENTURE - Difficulty-specific level sets
// Loaded after game.js, overrides the levels array
// ============================================

const levelSets = {

  // ---- EASY: wide platforms, few traps, checkpoints, forgiving gaps ----
  easy: [
    // E1: Gentle intro
    {
      player: { x: 40, y: 350 },
      platforms: [
        { x: 0,   y: 420, width: 220, height: 20, type: 'normal' },
        { x: 270, y: 380, width: 200, height: 20, type: 'normal' },
        { x: 520, y: 340, width: 200, height: 20, type: 'normal' },
        { x: 730, y: 300, width: 70,  height: 20, type: 'normal' }
      ],
      traps: [
        { x: 310, y: 360, width: 30, height: 20, type: 'static' }
      ],
      collectibles: [
        { x: 130, y: 390, type: 'coin' },
        { x: 370, y: 350, type: 'coin' },
        { x: 620, y: 310, type: 'coin' }
      ],
      checkpoints: [{ x: 500, y: 280 }],
      goal: { x: 740, y: 240, type: 'normal' }
    },
    // E2: Slow moving trap
    {
      player: { x: 40, y: 360 },
      platforms: [
        { x: 0,   y: 430, width: 180, height: 20, type: 'normal' },
        { x: 230, y: 390, width: 180, height: 20, type: 'normal' },
        { x: 460, y: 350, width: 180, height: 20, type: 'normal' },
        { x: 690, y: 310, width: 110, height: 20, type: 'normal' }
      ],
      traps: [
        { x: 260, y: 370, width: 30, height: 20, type: 'moving' },
        { x: 500, y: 330, width: 30, height: 20, type: 'static' }
      ],
      collectibles: [
        { x: 90,  y: 400, type: 'coin' },
        { x: 320, y: 360, type: 'coin' },
        { x: 560, y: 320, type: 'coin' },
        { x: 730, y: 280, type: 'star' }
      ],
      checkpoints: [{ x: 440, y: 290 }],
      goal: { x: 730, y: 250, type: 'normal' }
    },
    // E3: Fake platform + hidden trap (long delay)
    {
      player: { x: 40, y: 350 },
      platforms: [
        { x: 0,   y: 420, width: 160, height: 20, type: 'normal' },
        { x: 210, y: 370, width: 160, height: 20, type: 'normal' },
        { x: 420, y: 320, width: 160, height: 20, type: 'fake'   },
        { x: 420, y: 270, width: 160, height: 20, type: 'normal' },
        { x: 630, y: 220, width: 170, height: 20, type: 'normal' }
      ],
      traps: [
        { x: 240, y: 350, width: 30, height: 20, type: 'hidden' },
        { x: 660, y: 200, width: 30, height: 20, type: 'static' }
      ],
      collectibles: [
        { x: 80,  y: 390, type: 'coin' },
        { x: 280, y: 340, type: 'coin' },
        { x: 480, y: 240, type: 'coin' },
        { x: 700, y: 190, type: 'star' }
      ],
      checkpoints: [{ x: 400, y: 210 }],
      goal: { x: 740, y: 160, type: 'normal' }
    },
    // E4: Slow disappearing platforms
    {
      player: { x: 40, y: 380 },
      platforms: [
        { x: 0,   y: 440, width: 150, height: 20, type: 'normal'      },
        { x: 200, y: 400, width: 140, height: 20, type: 'disappearing' },
        { x: 390, y: 360, width: 140, height: 20, type: 'disappearing' },
        { x: 580, y: 320, width: 140, height: 20, type: 'normal'       },
        { x: 720, y: 270, width: 80,  height: 20, type: 'normal'       }
      ],
      traps: [
        { x: 220, y: 380, width: 30, height: 20, type: 'static' },
        { x: 600, y: 300, width: 30, height: 20, type: 'moving' }
      ],
      collectibles: [
        { x: 70,  y: 410, type: 'coin' },
        { x: 260, y: 370, type: 'coin' },
        { x: 450, y: 330, type: 'coin' },
        { x: 640, y: 290, type: 'coin' },
        { x: 740, y: 240, type: 'star' }
      ],
      checkpoints: [{ x: 560, y: 260 }],
      goal: { x: 730, y: 210, type: 'normal' }
    },
    // E5: Memory trap intro
    {
      player: { x: 40, y: 370 },
      platforms: [
        { x: 0,   y: 430, width: 160, height: 20, type: 'normal' },
        { x: 210, y: 390, width: 160, height: 20, type: 'normal' },
        { x: 420, y: 350, width: 160, height: 20, type: 'normal' },
        { x: 630, y: 300, width: 170, height: 20, type: 'normal' }
      ],
      traps: [
        { x: 240, y: 370, width: 40, height: 20, type: 'memory' },
        { x: 450, y: 330, width: 30, height: 20, type: 'moving'  }
      ],
      collectibles: [
        { x: 80,  y: 400, type: 'coin' },
        { x: 290, y: 360, type: 'coin' },
        { x: 500, y: 320, type: 'coin' },
        { x: 680, y: 270, type: 'star' }
      ],
      checkpoints: [{ x: 400, y: 290 }],
      goal: { x: 700, y: 240, type: 'moving' }
    }
  ],

  // ---- MEDIUM: unique zigzag layouts, mix of trap types ----
  medium: [
    // M1: Zigzag climb — platforms alternate left/right
    {
      player: { x: 50, y: 380 },
      platforms: [
        { x: 0,   y: 430, width: 180, height: 20, type: 'normal' },
        { x: 300, y: 390, width: 160, height: 20, type: 'normal' },
        { x: 80,  y: 340, width: 160, height: 20, type: 'normal' },
        { x: 380, y: 290, width: 160, height: 20, type: 'normal' },
        { x: 600, y: 240, width: 160, height: 20, type: 'normal' }
      ],
      traps: [
        { x: 340, y: 370, width: 35, height: 20, type: 'static' },
        { x: 120, y: 320, width: 35, height: 20, type: 'moving' }
      ],
      collectibles: [
        { x: 90,  y: 400, type: 'coin' },
        { x: 420, y: 360, type: 'coin' },
        { x: 640, y: 210, type: 'star' }
      ],
      goal: { x: 680, y: 180, type: 'normal' }
    },
    // M2: Island hopping — spaced platforms, hidden trap in the middle
    {
      player: { x: 40, y: 360 },
      platforms: [
        { x: 0,   y: 410, width: 130, height: 20, type: 'normal' },
        { x: 180, y: 370, width: 130, height: 20, type: 'normal' },
        { x: 360, y: 330, width: 130, height: 20, type: 'normal' },
        { x: 540, y: 290, width: 130, height: 20, type: 'normal' },
        { x: 680, y: 250, width: 120, height: 20, type: 'normal' }
      ],
      traps: [
        { x: 200, y: 350, width: 35, height: 20, type: 'hidden' },
        { x: 560, y: 270, width: 35, height: 20, type: 'hidden' }
      ],
      collectibles: [
        { x: 60,  y: 380, type: 'coin' },
        { x: 390, y: 300, type: 'coin' },
        { x: 700, y: 220, type: 'star' }
      ],
      goal: { x: 720, y: 190, type: 'normal' }
    },
    // M3: Moving spike gauntlet on a long flat run
    {
      player: { x: 40, y: 360 },
      platforms: [
        { x: 0,   y: 410, width: 760, height: 20, type: 'normal' },
        { x: 680, y: 350, width: 120, height: 20, type: 'normal' }
      ],
      traps: [
        { x: 150, y: 390, width: 30, height: 20, type: 'moving'        },
        { x: 320, y: 390, width: 30, height: 20, type: 'movingVertical' },
        { x: 490, y: 390, width: 30, height: 20, type: 'moving'        },
        { x: 620, y: 390, width: 30, height: 20, type: 'movingVertical' }
      ],
      collectibles: [
        { x: 80,  y: 380, type: 'coin' },
        { x: 250, y: 380, type: 'coin' },
        { x: 420, y: 380, type: 'coin' },
        { x: 700, y: 320, type: 'star' }
      ],
      goal: { x: 720, y: 290, type: 'normal' }
    },
    // M4: Disappearing bridge — must time your jumps
    {
      player: { x: 40, y: 360 },
      platforms: [
        { x: 0,   y: 410, width: 130, height: 20, type: 'normal'      },
        { x: 180, y: 380, width: 110, height: 20, type: 'disappearing' },
        { x: 340, y: 350, width: 110, height: 20, type: 'disappearing' },
        { x: 500, y: 320, width: 110, height: 20, type: 'disappearing' },
        { x: 650, y: 290, width: 110, height: 20, type: 'normal'       },
        { x: 720, y: 240, width: 80,  height: 20, type: 'normal'       }
      ],
      traps: [
        { x: 200, y: 360, width: 35, height: 20, type: 'static' },
        { x: 520, y: 300, width: 35, height: 20, type: 'static' }
      ],
      collectibles: [
        { x: 60,  y: 380, type: 'coin' },
        { x: 360, y: 320, type: 'coin' },
        { x: 670, y: 260, type: 'coin' },
        { x: 735, y: 210, type: 'star' }
      ],
      checkpoints: [{ x: 480, y: 260 }],
      goal: { x: 730, y: 180, type: 'normal' }
    },
    // M5: Fake floor trap — two levels, fake bottom
    {
      player: { x: 40, y: 340 },
      platforms: [
        { x: 0,   y: 390, width: 150, height: 20, type: 'normal' },
        { x: 200, y: 390, width: 150, height: 20, type: 'fake'   },
        { x: 200, y: 330, width: 150, height: 20, type: 'normal' },
        { x: 400, y: 280, width: 150, height: 20, type: 'normal' },
        { x: 600, y: 230, width: 150, height: 20, type: 'normal' },
        { x: 700, y: 180, width: 100, height: 20, type: 'normal' }
      ],
      traps: [
        { x: 230, y: 310, width: 35, height: 20, type: 'memory' },
        { x: 430, y: 260, width: 35, height: 20, type: 'moving' },
        { x: 630, y: 210, width: 35, height: 20, type: 'hidden' }
      ],
      collectibles: [
        { x: 70,  y: 360, type: 'coin' },
        { x: 420, y: 250, type: 'coin' },
        { x: 720, y: 150, type: 'star' }
      ],
      checkpoints: [{ x: 380, y: 220 }],
      goal: { x: 720, y: 120, type: 'normal' }
    },
    // M6: Wide arena with moving traps + checkpoint
    {
      player: { x: 40, y: 350 },
      platforms: [
        { x: 0,   y: 400, width: 200, height: 20, type: 'normal' },
        { x: 250, y: 360, width: 180, height: 20, type: 'normal' },
        { x: 480, y: 320, width: 180, height: 20, type: 'normal' },
        { x: 680, y: 270, width: 120, height: 20, type: 'normal' }
      ],
      traps: [
        { x: 270, y: 340, width: 35, height: 20, type: 'moving'        },
        { x: 500, y: 300, width: 35, height: 20, type: 'movingVertical' },
        { x: 700, y: 250, width: 35, height: 20, type: 'hidden'        }
      ],
      collectibles: [
        { x: 100, y: 370, type: 'coin' },
        { x: 330, y: 330, type: 'coin' },
        { x: 560, y: 290, type: 'coin' },
        { x: 710, y: 240, type: 'star' }
      ],
      checkpoints: [{ x: 460, y: 260 }],
      goal: { x: 720, y: 210, type: 'normal' }
    },
    // M7: Coin rush — disappearing platforms, lots of coins
    {
      player: { x: 40, y: 370 },
      platforms: [
        { x: 0,   y: 420, width: 140, height: 20, type: 'normal'      },
        { x: 190, y: 390, width: 120, height: 20, type: 'disappearing' },
        { x: 360, y: 355, width: 120, height: 20, type: 'disappearing' },
        { x: 530, y: 320, width: 120, height: 20, type: 'normal'       },
        { x: 680, y: 280, width: 120, height: 20, type: 'normal'       }
      ],
      traps: [
        { x: 210, y: 370, width: 30, height: 20, type: 'hidden' },
        { x: 380, y: 335, width: 30, height: 20, type: 'hidden' },
        { x: 550, y: 300, width: 30, height: 20, type: 'moving' }
      ],
      collectibles: [
        { x: 70,  y: 390, type: 'coin' },
        { x: 230, y: 360, type: 'coin' },
        { x: 400, y: 325, type: 'coin' },
        { x: 570, y: 290, type: 'coin' },
        { x: 710, y: 250, type: 'star' }
      ],
      checkpoints: [{ x: 510, y: 260 }],
      goal: { x: 720, y: 220, type: 'normal' }
    },
    // M8: Boss gauntlet — all trap types, two checkpoints
    {
      player: { x: 40, y: 370 },
      platforms: [
        { x: 0,   y: 420, width: 130, height: 20, type: 'normal'      },
        { x: 180, y: 390, width: 110, height: 20, type: 'fake'         },
        { x: 180, y: 340, width: 110, height: 20, type: 'normal'       },
        { x: 340, y: 300, width: 110, height: 20, type: 'disappearing' },
        { x: 500, y: 340, width: 110, height: 20, type: 'disappearing' },
        { x: 650, y: 290, width: 110, height: 20, type: 'normal'       },
        { x: 720, y: 240, width: 80,  height: 20, type: 'normal'       }
      ],
      traps: [
        { x: 200, y: 320, width: 35, height: 20, type: 'memory'        },
        { x: 360, y: 280, width: 35, height: 20, type: 'moving'        },
        { x: 515, y: 320, width: 35, height: 20, type: 'movingVertical' },
        { x: 665, y: 270, width: 35, height: 20, type: 'hidden'        }
      ],
      collectibles: [
        { x: 65,  y: 390, type: 'coin' },
        { x: 210, y: 310, type: 'coin' },
        { x: 370, y: 270, type: 'coin' },
        { x: 530, y: 310, type: 'coin' },
        { x: 670, y: 260, type: 'coin' },
        { x: 735, y: 210, type: 'star' }
      ],
      checkpoints: [{ x: 320, y: 240 }, { x: 630, y: 230 }],
      goal: { x: 730, y: 180, type: 'normal' }
    }
  ],

  // ---- HARD: narrow platforms, brutal gaps, fast traps everywhere ----
  hard: [
    // H1: Narrow ledges, fast movers from the start
    {
      player: { x: 30, y: 390 },
      platforms: [
        { x: 0,   y: 440, width: 90,  height: 15, type: 'normal' },
        { x: 140, y: 400, width: 70,  height: 15, type: 'normal' },
        { x: 270, y: 360, width: 70,  height: 15, type: 'normal' },
        { x: 400, y: 320, width: 70,  height: 15, type: 'fake'   },
        { x: 530, y: 280, width: 70,  height: 15, type: 'normal' },
        { x: 660, y: 240, width: 70,  height: 15, type: 'normal' },
        { x: 730, y: 190, width: 70,  height: 15, type: 'normal' }
      ],
      traps: [
        { x: 150, y: 382, width: 22, height: 15, type: 'moving'        },
        { x: 410, y: 302, width: 22, height: 15, type: 'moving'        },
        { x: 540, y: 262, width: 22, height: 15, type: 'movingVertical' },
        { x: 670, y: 222, width: 22, height: 15, type: 'moving'        }
      ],
      collectibles: [
        { x: 45,  y: 410, type: 'coin' },
        { x: 285, y: 330, type: 'coin' },
        { x: 745, y: 160, type: 'star' }
      ],
      goal: { x: 735, y: 130, type: 'normal' }
    },
    // H2: Hidden traps on every platform, tiny ledges
    {
      player: { x: 30, y: 400 },
      platforms: [
        { x: 0,   y: 440, width: 85,  height: 15, type: 'normal' },
        { x: 135, y: 400, width: 75,  height: 15, type: 'normal' },
        { x: 270, y: 360, width: 75,  height: 15, type: 'normal' },
        { x: 405, y: 320, width: 75,  height: 15, type: 'normal' },
        { x: 540, y: 280, width: 75,  height: 15, type: 'normal' },
        { x: 675, y: 240, width: 75,  height: 15, type: 'normal' },
        { x: 720, y: 190, width: 80,  height: 15, type: 'normal' }
      ],
      traps: [
        { x: 145, y: 382, width: 22, height: 15, type: 'hidden' },
        { x: 280, y: 342, width: 22, height: 15, type: 'hidden' },
        { x: 415, y: 302, width: 22, height: 15, type: 'hidden' },
        { x: 550, y: 262, width: 22, height: 15, type: 'moving' },
        { x: 685, y: 222, width: 22, height: 15, type: 'moving' }
      ],
      collectibles: [
        { x: 40,  y: 410, type: 'coin' },
        { x: 420, y: 290, type: 'coin' },
        { x: 735, y: 160, type: 'star' }
      ],
      goal: { x: 730, y: 130, type: 'normal' }
    },
    // H3: Disappearing platforms + fast moving traps
    {
      player: { x: 30, y: 390 },
      platforms: [
        { x: 0,   y: 440, width: 90,  height: 15, type: 'normal'      },
        { x: 145, y: 405, width: 80,  height: 15, type: 'disappearing' },
        { x: 285, y: 365, width: 80,  height: 15, type: 'disappearing' },
        { x: 425, y: 325, width: 80,  height: 15, type: 'normal'       },
        { x: 565, y: 285, width: 80,  height: 15, type: 'disappearing' },
        { x: 700, y: 245, width: 80,  height: 15, type: 'normal'       },
        { x: 720, y: 190, width: 80,  height: 15, type: 'normal'       }
      ],
      traps: [
        { x: 155, y: 387, width: 22, height: 15, type: 'moving'        },
        { x: 295, y: 347, width: 22, height: 15, type: 'movingVertical' },
        { x: 435, y: 307, width: 22, height: 15, type: 'moving'        },
        { x: 575, y: 267, width: 22, height: 15, type: 'moving'        },
        { x: 710, y: 227, width: 22, height: 15, type: 'hidden'        }
      ],
      collectibles: [
        { x: 45,  y: 410, type: 'coin' },
        { x: 440, y: 295, type: 'coin' },
        { x: 580, y: 255, type: 'coin' },
        { x: 735, y: 160, type: 'star' }
      ],
      checkpoints: [{ x: 405, y: 265 }],
      goal: { x: 730, y: 130, type: 'normal' }
    },
    // H4: Memory traps + fake platforms + moving goal, tall climb
    {
      player: { x: 30, y: 400 },
      platforms: [
        { x: 0,   y: 440, width: 90,  height: 15, type: 'normal' },
        { x: 140, y: 410, width: 75,  height: 15, type: 'fake'   },
        { x: 140, y: 360, width: 75,  height: 15, type: 'normal' },
        { x: 275, y: 320, width: 75,  height: 15, type: 'normal' },
        { x: 410, y: 280, width: 75,  height: 15, type: 'fake'   },
        { x: 410, y: 230, width: 75,  height: 15, type: 'normal' },
        { x: 545, y: 190, width: 75,  height: 15, type: 'normal' },
        { x: 680, y: 150, width: 80,  height: 15, type: 'normal' },
        { x: 720, y: 100, width: 80,  height: 15, type: 'normal' }
      ],
      traps: [
        { x: 150, y: 342, width: 22, height: 15, type: 'memory'        },
        { x: 285, y: 302, width: 22, height: 15, type: 'moving'        },
        { x: 420, y: 212, width: 22, height: 15, type: 'memory'        },
        { x: 555, y: 172, width: 22, height: 15, type: 'movingVertical' },
        { x: 690, y: 132, width: 22, height: 15, type: 'moving'        }
      ],
      collectibles: [
        { x: 45,  y: 410, type: 'coin' },
        { x: 290, y: 290, type: 'coin' },
        { x: 560, y: 160, type: 'coin' },
        { x: 735, y: 70,  type: 'star' }
      ],
      checkpoints: [{ x: 390, y: 170 }],
      goal: { x: 730, y: 40, type: 'moving' }
    },
    // H5: Gauntlet — all trap types, tiny platforms, brutal
    {
      player: { x: 30, y: 410 },
      platforms: [
        { x: 0,   y: 450, width: 75,  height: 15, type: 'normal'      },
        { x: 120, y: 420, width: 65,  height: 15, type: 'disappearing' },
        { x: 240, y: 385, width: 65,  height: 15, type: 'fake'         },
        { x: 240, y: 335, width: 65,  height: 15, type: 'normal'       },
        { x: 360, y: 300, width: 65,  height: 15, type: 'disappearing' },
        { x: 480, y: 265, width: 65,  height: 15, type: 'normal'       },
        { x: 600, y: 225, width: 65,  height: 15, type: 'disappearing' },
        { x: 720, y: 180, width: 80,  height: 15, type: 'normal'       }
      ],
      traps: [
        { x: 130, y: 402, width: 20, height: 15, type: 'hidden'        },
        { x: 250, y: 317, width: 20, height: 15, type: 'memory'        },
        { x: 370, y: 282, width: 20, height: 15, type: 'moving'        },
        { x: 490, y: 247, width: 20, height: 15, type: 'movingVertical' },
        { x: 610, y: 207, width: 20, height: 15, type: 'hidden'        },
        { x: 730, y: 162, width: 20, height: 15, type: 'moving'        }
      ],
      collectibles: [
        { x: 38,  y: 420, type: 'coin' },
        { x: 255, y: 305, type: 'coin' },
        { x: 495, y: 235, type: 'coin' },
        { x: 740, y: 150, type: 'star' }
      ],
      checkpoints: [{ x: 460, y: 205 }],
      goal: { x: 730, y: 120, type: 'moving' }
    }
  ]
};

// Override loadLevel to pick the right set based on difficulty
const _originalLoadLevel = loadLevel;
function loadLevel(levelIndex) {
    const set = levelSets[gameState.difficulty] || levelSets.medium;
    if (levelIndex >= set.length) {
        showVictoryModal();
        return;
    }
    const level = set[levelIndex];
    gameState.currentLevel = levelIndex;
    gameState.levelStartTime = Date.now();
    gameState.levelCoins = 0;
    gameState.currentCheckpoint = null;

    gameState.player = new Player(level.player.x, level.player.y);
    gameState.platforms = level.platforms.map(p => new Platform(p.x, p.y, p.width, p.height, p.type));
    gameState.traps = level.traps.map(t => new Trap(t.x, t.y, t.width, t.height, t.type));
    gameState.goal = new Goal(level.goal.x, level.goal.y, level.goal.type);
    gameState.checkpoints = level.checkpoints ? level.checkpoints.map(c => new Checkpoint(c.x, c.y)) : [];
    gameState.collectibles = level.collectibles ? level.collectibles.map(c => new Collectible(c.x, c.y, c.type)) : [];
    updateUI();
}
