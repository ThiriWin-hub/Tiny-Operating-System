# Tiny Operating System

A custom 32-bit x86 operating system developed using C and NASM Assembly, with an interactive browser-based demonstration powered by the v86 emulator and WebAssembly.

This project was originally developed as part of the Operating Systems module at the University of the West of England (UWE Bristol) and extended into an interactive web application for my software development portfolio.

## Project Overview

Tiny Operating System demonstrates fundamental operating system concepts, including kernel initialisation, memory-mapped framebuffer output, hardware interrupts, keyboard input handling and command-line interaction.

The project consists of two bootable operating system demonstrations that can be launched directly in a web browser without installing additional software.

## Features

### Part 1 — Operating System Foundations

- Bootable 32-bit x86 kernel
- GRUB and Multiboot integration
- VGA framebuffer text output
- Text colour handling
- Cursor positioning
- Integer output
- Arithmetic calculations
- Screen management

### Part 2 — Interactive Operating System

- Custom keyboard driver
- Hardware interrupt handling
- Interrupt Descriptor Table (IDT)
- Programmable Interrupt Controller (PIC)
- Keyboard input buffering
- Interactive command-line terminal
- Command history
- Tab autocompletion
- Terminal colour management
- Simulated file listing
- Screen clearing and scrolling

### Browser-Based Demonstration

- Embedded x86 emulation using v86
- WebAssembly integration
- Switching between operating system demonstrations
- Restart and fullscreen controls
- Physical keyboard interaction
- Virtual keyboard controls
- Quick command input
- Selectable example commands
- Responsive layouts for mobile, tablet and desktop devices

## Available Commands

| Command | Description |
| --- | --- |
| `help` | Display available commands |
| `echo hello world` | Print a message to the terminal |
| `version` | Display the operating system version |
| `color pink` | Change the terminal text colour |
| `ls` | Display a simulated file listing |
| `clear` | Clear the terminal screen |

Available terminal colours:

- Red
- Green
- Blue
- Yellow
- Cyan
- Pink
- White

## Keyboard Controls

| Key | Function |
| --- | --- |
| Up Arrow | Recall previous commands |
| Down Arrow | Navigate command history |
| Tab | Autocomplete commands |
| Backspace | Delete characters |
| Enter | Execute commands |
| F2 | Release the physical terminal keyboard |

The browser interface also provides virtual keyboard buttons for demonstrating command history, autocompletion and input handling without requiring a physical keyboard.

## Technologies Used

### Operating System Development

- C
- NASM Assembly
- x86 Architecture
- GCC
- GNU Linker (LD)
- GRUB
- Makefile
- QEMU
- VGA Framebuffer
- Hardware Interrupts

### Web Development

- HTML5
- CSS3
- JavaScript
- WebAssembly
- v86 Emulator
- SeaBIOS

## Project Structure

```text
Tiny-Operating-System/
├── web/
│   ├── emulator/
│   │   ├── libv86.js
│   │   ├── seabios.bin
│   │   ├── v86.wasm
│   │   └── vgabios.bin
│   ├── os/
│   │   ├── part1.iso
│   │   └── part2.iso
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .gitignore
└── README.md
```

This repository contains the browser interface, emulator assets and compiled bootable ISO images. The original C and Assembly coursework source files are maintained separately.

## How to Run Locally

### 1. Open the project directory

Open the Tiny-Operating-System folder in a terminal.

### 2. Start a local HTTP server

Python 3 is required for this method.

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

### 3. Open the application

Visit the following address in a web browser:

```text
http://localhost:8000
```

When using VS Code Remote SSH, forward port 8000 to access the application from your local browser.

### 4. Launch the operating system

Select Launch Part 1 to explore operating system foundations or Launch Part 2 to interact with the command-line terminal.

For Part 2, wait until the `myos>` prompt appears before entering commands.

## Testing

The application was manually tested using the following viewport sizes:

| Device | Resolution |
| --- | --- |
| Mobile phone | 390 × 844 |
| Tablet | 820 × 1180 |
| Laptop | 1440 × 900 |

Testing covered:

- Operating system boot and initialisation
- Terminal command execution
- Command history
- Tab autocompletion
- Physical and virtual keyboard interaction
- Quick command input
- Terminal colour changes
- Restart and fullscreen functionality
- Switching between demonstrations
- Responsive layouts

Responsive testing was performed using Chrome Developer Tools.

## Learning Outcomes

Through this project, I developed practical experience in:

- Low-level systems programming
- Computer architecture
- Kernel development
- Hardware and software interaction
- Interrupt-driven programming
- Memory-mapped input and output
- Command-line interface development
- Browser-based emulation
- WebAssembly integration
- Responsive web development
- Software testing and debugging

## Acknowledgements

This project was developed as part of the Operating Systems module at UWE Bristol.

The browser demonstration uses third-party components, including v86, SeaBIOS, VGA BIOS and GRUB.

These components are not original implementations by the author and remain subject to their respective licences.

Publication and redistribution requirements must be verified against the exact versions included before public distribution.

## Author

**Thiri Win**

BSc Computer Science

University of the West of England (UWE Bristol)

- Portfolio: https://thiri.net
- GitHub: https://github.com/ThiriWin-hub