import { expandedQuestions } from './questions-expanded.js';
import { revisions } from './question-revisions.js';
import { rationales } from './rationales/index.js';
const trueFalse = ['True', 'False'];

function makeQuestion(id, topic, prompt, choices, answer, explanation, reference) {
  const chapter = Number(id.split('-')[0].slice(1));
  const isTrueFalse = typeof answer === 'boolean';
  return {
    id, chapter, topic, prompt,
    type: isTrueFalse ? 'true-false' : 'multiple-choice',
    choices: isTrueFalse ? trueFalse : choices,
    answer: isTrueFalse ? Number(!answer) : answer,
    explanation,
    reference,
  };
}

const starterQuestions = [
  makeQuestion('C7-001', 'Registers', 'The memory address register contains the location selected for a memory read or write.', null, true,
    'The MAR supplies the address. The MDR carries the value being read or written.', 'Slides 11–13 · Assignment 7.6'),
  makeQuestion('C7-002', 'Registers', 'Which register holds the instruction that the processor is currently decoding?', ['Program counter', 'Memory address register', 'Instruction register', 'Stack pointer'], 2,
    'The instruction register holds the fetched instruction. The program counter tracks where to fetch an instruction.', 'Slides 9, 19–21 · Assignment 7.3'),
  makeQuestion('C7-003', 'Memory addressing', 'A machine has a 12-bit address register and addresses one byte per location. How much memory can it address?', ['12 bytes', '1 KiB', '2 KiB', '4 KiB'], 3,
    'Twelve bits encode 2¹² = 4,096 addresses. At one byte per address, that is 4,096 bytes, or 4 KiB.', 'Slide 16 · Assignment 7.7'),
  makeQuestion('C7-004', 'Fetch and execute', 'During instruction fetch, the program counter supplies the next instruction address to the memory address register (MAR).', null, true,
    'The MAR selects the memory location, the fetched word arrives in the MDR, and the instruction moves to the instruction register.', 'Slides 19–21 · Assignment 7.10'),
  makeQuestion('C7-005', 'Instruction behavior', 'A rotate operation discards bits that leave one end of the register.', null, false,
    'A rotate wraps the bits around to the other end. A shift discards outgoing bits and fills vacated positions according to the shift type.', 'Slide 27 · Assignment 7.16'),
  makeQuestion('C7-006', 'Instruction formats', 'What is the minimum opcode width for 32 distinct instructions?', ['4 bits', '5 bits', '6 bits', '32 bits'], 1,
    'An opcode field of n bits can encode up to 2ⁿ operations. Five bits give exactly 32 distinct patterns.', 'Slides 34–37 · Assignment 7.20'),
  makeQuestion('C7-007', 'Instruction behavior', 'A stack can save multiple return addresses in last-in, first-out order when subroutine calls are nested.', null, true,
    'Each call pushes its return address. The latest call returns first by popping the most recently pushed address.', 'Slides 29–32 · Assignment 7.18'),
  makeQuestion('C7-008', 'Registers', 'A normal register-to-register copy clears the source register.', null, false,
    'A copy writes the source value to the destination while preserving the value in the source register.', 'Slide 10 · Assignment 7.4'),

  makeQuestion('C8-001', 'Pipelining', 'In an ideal full pipeline, overlapping instructions can raise throughput without reducing the latency of an individual instruction.', null, true,
    'Instructions occupy different stages at the same time. The pipeline can complete work more frequently while each instruction still passes through the required stages.', 'Slides 9–10 · Chapter 8 assignment, pipelining written response'),
  makeQuestion('C8-002', 'Pipelining', 'What can happen to instructions fetched after a branch whose direction was predicted incorrectly?', ['They are treated as cache writes', 'They replace the branch instruction', 'They are discarded and fetching resumes on the correct path', 'They always finish before the branch can execute'], 2,
    'Instructions from the wrong path cannot commit architectural results. The processor redirects fetching to the correct path.', 'Slide 11'),
  makeQuestion('C8-003', 'Superscalar execution', 'A superscalar core can issue more than one suitable instruction in a cycle using multiple execution resources.', null, true,
    'Multiple execution units can work in parallel when dependencies and available resources allow it.', 'Slides 12–15'),
  makeQuestion('C8-004', 'Caches', 'A loop repeatedly reuses the same instruction bytes. Which principle makes those instructions good cache candidates?', ['Temporal locality', 'Memory interleaving', 'Write-through', 'Spatial locality'], 0,
    'Temporal locality is reuse of the same address over time. Spatial locality is access to nearby addresses.', 'Slides 18, 21 · Chapter 8 assignment, locality written response'),
  makeQuestion('C8-005', 'Caches', 'With write-through caching, a write updates only the cache and reaches the next memory level when a dirty block is evicted.', null, false,
    'This describes write-back. Write-through also forwards writes to the next memory level as they occur.', 'Slides 18–20 · Chapter 8 assignment, cache writes written response'),
  makeQuestion('C8-006', 'Caches', 'A cache lookup misses. What does the cache controller typically request?', ['A new program counter', 'An interrupt vector', 'A new clock period', 'The relevant block from the next level in the memory hierarchy'], 3,
    'The controller fetches the block containing the requested address from a lower level, such as the next cache or main memory.', 'Slides 19–22 · Chapter 8 assignment, cache lookup written response'),
  makeQuestion('C8-007', 'Multiprocessing', 'Adding a second processor always doubles application performance.', null, false,
    'Serial work, synchronization, and shared resource contention limit the gains from extra processors.', 'Slides 24–28 · Chapter 8 assignment, CPU scaling written response'),
  makeQuestion('C8-008', 'Memory interleaving', 'Putting successive addresses in different memory banks can help overlap memory operations.', null, true,
    'Interleaving distributes addresses among banks so useful work can overlap across banks when the access pattern allows it.', 'Slides 16–17'),

  makeQuestion('C9-001', 'Programmed I/O', 'With polling, the CPU checks a device status register to determine whether the device is ready.', null, true,
    'The program reads device status and can repeat the check while waiting. With an interrupt, a device can signal when service is needed.', 'Slides 9–15'),
  makeQuestion('C9-002', 'Interrupts', 'An interrupt supplies a vector that identifies the associated handler. What kind of interrupt handling is this?', ['Programmed I/O', 'Polled I/O', 'DMA', 'Vectored interrupts'], 3,
    'A vectored interrupt provides an identifier or address used to dispatch to a handler. Polling can require checking devices to find the requester.', 'Slides 21–23'),
  makeQuestion('C9-003', 'DMA', 'After setting up a typical DMA disk read, the CPU must copy every byte into memory itself.', null, false,
    'The DMA-capable controller handles the block transfer after setup. The CPU can do other work and receive a completion interrupt.', 'Slides 25–27 · Chapter 9 assignment, DMA written responses'),
  makeQuestion('C9-004', 'DMA', 'A disk controller interrupts the CPU after completing a DMA read. What is the usual purpose?', ['To announce that the transfer is complete', 'To ask the CPU for every byte', 'To let the CPU choose the file for the first time', 'To repeat the transfer using polling'], 0,
    'The completion signal allows the OS to handle the result and notify or wake the requester.', 'Slides 25–27 · Chapter 9 assignment, DMA completion written response'),
  makeQuestion('C9-005', 'Interrupts', 'A divide-by-zero exception is tied to the instruction being executed. A disk transfer completion interrupt is external to that instruction stream.', null, true,
    'The CPU detects the arithmetic exception during instruction execution. The disk controller signals completion on its own schedule.', 'Slides 13–17 · Chapter 9 assignment, interrupt comparison written response'),
  makeQuestion('C9-006', 'Interrupts', 'How many bits are needed to represent IRQ identifiers numbered 0 to 31?', ['4', '6', '5', '31'], 2,
    'The range contains 32 identifiers. Five binary bits provide 2⁵ = 32 patterns.', 'Slides 13–14, 21–22 · Chapter 9 assignment, IRQ written response'),
  makeQuestion('C9-007', 'Buses', 'A single point-to-point link can attach three devices to the same shared path.', null, false,
    'Each point-to-point link joins two endpoints. A multipoint bus can attach several devices to a shared communication path.', 'Slides 31–35'),
  makeQuestion('C9-008', 'Interrupts', 'A system with interrupt priorities must always service pending requests in their arrival order.', null, false,
    'Priority can determine which pending request is serviced first. Whether a higher-priority interrupt can preempt an active handler depends on masking and architecture.', 'Slides 21–24 · Chapter 9 assignment, interrupt priority written response'),

  makeQuestion('C10-001', 'Flash storage', 'Because flash retains its contents without power, its cells can be rewritten indefinitely.', null, false,
    'Flash is nonvolatile. Repeated program/erase cycles wear cells, so SSD controllers distribute writes to spread that wear.', 'Slides 8–10 · Chapter 10 assignment, SSD written response'),
  makeQuestion('C10-002', 'Magnetic disks', 'Which delay describes waiting for the desired sector to rotate under the head?', ['Seek time', 'Transfer time', 'Rotational latency', 'Controller processing time'], 2,
    'Seek time is the movement to the track. Rotational latency is the wait for the sector. Transfer time covers moving the actual data.', 'Slides 16–17'),
  makeQuestion('C10-003', 'Disk layouts', 'Constant angular velocity keeps rotational speed fixed as the read head moves between inner and outer tracks.', null, true,
    'Constant angular velocity keeps RPM fixed. At the same RPM, the surface moves faster under the head on an outer track.', 'Slides 13–15'),
  makeQuestion('C10-004', 'Magnetic disks', 'A disk has 5,000 tracks per surface, 200 sectors per track, and 4 recording surfaces. Each sector stores 512 bytes. What is the capacity in decimal GB?', ['0.512 GB', '2.048 GB', '4.096 GB', '8.192 GB'], 1,
    'Multiply 5,000 × 200 × 4 × 512 to get 2,048,000,000 bytes. Divide by one billion to get 2.048 GB.', 'Slides 12, 16–18 · Chapter 10 assignment, capacity written response'),
  makeQuestion('C10-005', 'RAID', 'RAID 0 can recover the array’s data after any one member drive fails.', null, false,
    'RAID 0 stripes data across drives and provides no redundancy. Losing one member removes part of the array’s data.', 'Slides 19–23'),
  makeQuestion('C10-006', 'RAID', 'Why can a controller serve some reads faster with several drives that all hold identical mirrored data?', ['It removes redundant copies before reading', 'It writes parity to every drive', 'It doubles each drive’s rotation speed', 'It can read different requested blocks from different drives in parallel'], 3,
    'Each copy contains the same blocks, so the controller can distribute a multiblock read among the drives. The gain depends on the workload and implementation.', 'Slides 20–22 · Chapter 10 assignment, mirrored read written response'),
  makeQuestion('C10-007', 'Displays', 'An OLED pixel emits its own light, so the panel can operate without a separate backlight.', null, true,
    'OLED pixels are emissive. A typical transmissive LCD instead controls how much light passes through from a backlight.', 'Slides 36–39'),
  makeQuestion('C10-008', 'Optical storage', 'A constant linear velocity drive must spin faster when reading near the center than when reading near the edge.', null, true,
    'For a smaller radius, the drive needs greater angular speed to keep the linear speed of the track under the head the same.', 'Slides 13, 24–26'),

  makeQuestion('C11-001', 'System architecture', 'A bus hierarchy can accommodate devices with different bandwidth and latency needs.', null, true,
    'A system uses different interconnects and controllers so high-speed paths can serve demanding components while other buses support peripherals.', 'Slides 10–16'),
  makeQuestion('C11-002', 'PCI Express', 'What is a PCI Express lane?', ['A shared parallel data bus', 'A serial link with separate transmit and receive paths', 'A DRAM memory bank', 'A USB hub port'], 1,
    'A PCIe lane has independent transmit and receive paths and can carry traffic both ways. Wider links aggregate multiple lanes.', 'Slides 17–18 · Chapter 11 assignment, PCIe items'),
  makeQuestion('C11-003', 'USB', 'USB hubs allow multiple devices to share connectivity back to the host.', null, true,
    'Hubs provide downstream ports while maintaining an upstream connection in a host-centered hierarchy.', 'Slide 19 · Chapter 11 assignment, USB connection item'),
  makeQuestion('C11-004', 'I/O channels', 'Which term describes the instructions executed by a mainframe channel subsystem to manage I/O?', ['Cache tags', 'USB descriptors', 'Channel control words', 'Interrupt request lines'], 2,
    'Channel control words direct the channel’s I/O work. The channel can carry it out independently of the main CPU’s instruction stream.', 'Slides 22–23 · Chapter 11 assignment, channel items'),
  makeQuestion('C11-005', 'I/O channels', 'A mainframe channel subsystem requires the main CPU to execute each device-transfer step directly.', null, false,
    'The channel subsystem runs channel instructions and offloads I/O work from the CPU.', 'Slides 22–23 · Chapter 11 assignment, channel items'),
  makeQuestion('C11-006', 'System architecture', 'Which comparison describes a traditional northbridge/southbridge PC layout?', ['Both chips manage only peripheral storage', 'The southbridge holds the CPU registers', 'The northbridge supplies power to the southbridge', 'The northbridge handles fast CPU/memory connections, while the southbridge handles slower peripheral connections'], 3,
    'In this historical layout, the northbridge handled higher-speed components, and the southbridge connected slower I/O. Modern systems often integrate these functions differently.', 'Slides 7–15 · Chapter 11 assignment, chipset written response'),
  makeQuestion('C11-007', 'PCI Express', 'A PCIe x4 link has one lane that always transfers four times as fast as a single lane on an x1 link.', null, false,
    'The x-number gives the link width in lanes. Actual bandwidth also depends on the negotiated PCIe generation.', 'Slide 18 · Chapter 11 assignment, PCIe lane-width item'),
  makeQuestion('C11-008', 'System architecture', 'A smartphone and a mainframe can both be described in terms of components, controllers, and interconnections.', null, true,
    'Both need processing, memory, and I/O, along with ways to move data among those parts. Their implementations serve different workloads.', 'Slides 3–6'),
];
function teaching(id) {
  const r = rationales[id];
  return r ? { concept: r.concept, whyNot: r.whyNot, whyNotCheck: r.verify || [] } : {};
}
export const questions = [...starterQuestions, ...expandedQuestions].map(question => ({ ...question, ...revisions[question.id], ...teaching(question.id) }));
