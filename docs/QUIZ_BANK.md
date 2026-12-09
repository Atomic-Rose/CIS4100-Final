# Original quiz bank

Chapters 8–11 contain 142 numbered items from four text exports. Chapter 12 adds 39 numbered items from a separate quiz transcription. Only original prompts and choices enter the runtime catalog; scores, learner responses, and long answer-key annotations are omitted. Supported fill-ins use added multiple-choice options in scored sessions and retain the original recall prompts on flashcards. Imports trim whitespace; two missing formulas are separately and explicitly restored from the older Assignment 10 PDF, page 6.

## Inventory

| Quiz chapter | Imported | Scored TF/MC | Ungraded recall | Held |
| --- | ---: | ---: | ---: | ---: |
| 8 | 35 | 23 | 12 | 0 |
| 9 | 36 | 25 | 5 | 6 |
| 10 | 36 | 27 | 9 | 0 |
| 11 | 35 | 20 | 2 | 13 |
| 12 | 39 | 34 | 5 | 0 |

## Meaning of the checks

- **Original quiz match:** chapter/question number, prompt and choices are retained from the supplied text. The import fixture tests these separately from the app’s existing rewritten bank.
- **Slide checked:** a cited slide passage or inspected diagram/table supports the tested answer or concept. This does not mean every clause appears verbatim on a slide, nor that an official Canvas key was visible.
- **Chapter 12:** answers are independently prepared and checked against networking references, including Irv Englander’s *The Architecture of Computer Hardware, Systems Software, and Networking*, 5th ed., chapter 12. No marked key was supplied.
- **Chapter 12 graded attempt review:** the export confirms the fill-in responses for Questions 15–23, but omits the objective selections and leaves Questions 36–39 ungraded. Englander and Wong, 6th ed., §§12.3–12.4 support Q6 True, Q10 True, and Q32 Edge router. Q14 retains Uniform Resource Locator per [RFC 1738](https://datatracker.ietf.org/doc/html/rfc1738). The export marked that expansion incorrect without showing the accepted response.
- **Objective keys:** most copied True/False and MC items lose selection markings. “Correct answer”/points do not identify the selected choice. Answers are independently adjudicated from the provided course material.
- **Recall:** the original fill-in/written prompt is preserved and the model response is independently authored. Pending student work is not promoted to an official key. Self-checks are not automatically graded or added to scored progress.
- **Held:** ambiguous/conflicting wording or missing support stays outside scored practice and recall. It remains visible in the source-review disclosure.
- **Historical wording:** time-sensitive phrases and quiz typos are retained. Feedback supplies context rather than claiming historical interface rates describe every current product.
- **Source pools:** original quiz practice/mocks use only admitted quiz records. Similar questions and result recommendations stay in that pool. The prior 171-question bank remains Extra practice with all IDs/answers unchanged.

## Direct visual evidence

The embedded Chapter 9 slide 6 table was inspected: keyboard type Character/data rate Very low, touchpad Very low, flash drive Medium to high. Chapter 9 slide 20 visibly labels One quantum between clock interrupts. Chapter 10 slide 6 shows the memory/storage hierarchy. The original Assignment 10 PDF page 6 was inspected for the formulas and marked selections: half a rotation → Average latency; one sector per sectors-per-rotation × rotation-rate → Transfer time. The original Chapter 11 bridge/SATA diagrams were also inspected in the earlier source review. Chapter 8 Q5 and Q15 use marked Canvas answers. The supplied Chapter 8 copy matches all 35 catalog items and includes graded feedback for the Q27 code-morphing prompt. The Chapter 10 copy matches all 36 items. The Q14 and Q16 screenshots preserve the feedback alongside the unexpected zero scores. Q33 presents both capacity unit conventions as ungraded recall.

## Records

| ID | Format/use | Evidence or hold reason |
| --- | --- | --- |
| Q8-001 | true-false / Scored original | Ch 8, slide(s) 3: The architecture-family list explicitly includes IBM mainframes. |
| Q8-002 | true-false / Scored original | Ch 8, slide(s) 3: The architecture list explicitly includes IBM POWER/PowerPC. |
| Q8-003 | true-false / Scored original | Ch 8, slide(s) 3: ARM appears in the architecture-family list. |
| Q8-004 | true-false / Scored original | Ch 8, slide(s) 3, 4: The traditional design categories are CISC and RISC. |
| Q8-005 | true-false / Scored original | Chapter 8 Canvas assignment, PDF page 2. Canvas marked False. Integer division and floating-point arithmetic can take multiple execution steps. The actual cost varies with the operation and CPU implementation. |
| Q8-006 | true-false / Scored original | Ch 8, slide(s) 5, 6: Instruction-cycle timing and pipeline/parallel enhancements are discussed together. |
| Q8-007 | true-false / Scored original | Ch 8, slide(s) 7, 15: Fetch/decode roles and data/register dependencies support the register-transfer interpretation. |
| Q8-008 | true-false / Recall, ungraded | Chapter 8 Canvas assignment, PDF page 2. Canvas expected False. Clock activity and program execution are different things. The wording leaves the relationship unclear, so use the Canvas answer here as a self-check. |
| Q8-009 | true-false / Scored original | Ch 8, slide(s) 9, 12, 13: Pipelining overlaps instruction cycles; superscalar resources execute instructions in parallel. |
| Q8-010 | true-false / Scored original | Ch 8, slide(s) 12, 15: Out-of-order processing and dependency hazards are explicitly listed. |
| Q8-011 | multiple-choice / Scored original | Ch 8, slide(s) 3, 4: Architecture categories are distinguished by instruction sets, register use, and formats. |
| Q8-012 | multiple-choice / Recall, ungraded | Chapter 8 Canvas assignment, PDF page 3. Canvas accepted Word size. In practice, operand width can affect how many steps an operation needs, so the expected answer is specific to this quiz wording. |
| Q8-013 | multiple-choice / Scored original | Ch 8, slide(s) 9: Instruction pipelining is defined as overlap of fetch-execute cycles. |
| Q8-014 | multiple-choice / Scored original | Ch 8, slide(s) 12, 13: Multiple units permit simultaneous execution of several instructions. |
| Q8-015 | multiple-choice / Scored original | Chapter 8 Canvas assignment, PDF page 4. Canvas accepted twenty to thirty instructions in this historical example. Modern CPUs differ in how many instructions they can examine for independent work. |
| Q8-016 | multiple-choice / Scored original | Ch 8, slide(s) 15: Branch History Table is explicitly named as a branch-prediction aid. |
| Q8-017 | multiple-choice / Scored original | Ch 8, slide(s) 16: Memory is described as slow compared with CPU processing. |
| Q8-018 | multiple-choice / Scored original | Ch 8, slide(s) 16: The example contrasts a 0.5 ns CPU cycle with a 70 ns DRAM access. |
| Q8-019 | multiple-choice / Scored original | Ch 8, slide(s) 16: Wide-path access retrieves multiple bytes rather than one byte at a time. |
| Q8-020 | multiple-choice / Scored original | Ch 8, slide(s) 18: Cache line is named as the transfer unit for a block. |
| Q8-021 | multiple-choice / Scored original | Ch 8, slide(s) 21: Most references are described as confined to a small region at a given time. |
| Q8-022 | multiple-choice / Scored original | Ch 8, slide(s) 21: Small loops, procedures and functions are given as locality examples. |
| Q8-023 | multiple-choice / Scored original | Ch 8, slide(s) 24, 25: Threads are independent program segments available for concurrent execution. |
| Q8-024 | multiple-choice / Scored original | Ch 8, slide(s) 24: Parallel processing is described through independent program segments called threads. |
| Q8-025 | multiple-choice / Scored original | Ch 8, slide(s) 25, 28: SMP processors have equal access to shared resources, including programs, memory and I/O. |
| Q8-026 | written / Recall, ungraded | Ch 8, slide(s) 3: The architecture list contains all five named families. |
| Q8-027 | written / Recall, ungraded | Chapter 8 Canvas assignment, PDF page 7. The processor retains compatibility with the original instruction set while executing a simpler internal representation. |
| Q8-028 | written / Recall, ungraded | Ch 8, slide(s) 9, 12, 13: Pipelining is defined as overlap of successive fetch-execute cycles. |
| Q8-029 | written / Recall, ungraded | Ch 8, slide(s) 9, 12, 13: Pipeline overlap and parallel execution units improve the rate of completing work. |
| Q8-030 | written / Recall, ungraded | Ch 8, slide(s) 15: These hazards and register-renaming mechanisms are explicitly listed. |
| Q8-031 | written / Recall, ungraded | Ch 8, slide(s) 18: Tags and the cache-controller tag check are explicitly described. |
| Q8-032 | written / Recall, ungraded | Ch 8, slide(s) 16, 18, 21: The CPU-memory speed gap and locality explain the cache benefit. |
| Q8-033 | written / Recall, ungraded | Ch 8, slide(s) 18, 19, 20: The two synchronization policies are explicitly named; the quiz feedback supplies the detailed contrast. |
| Q8-034 | written / Recall, ungraded | Ch 8, slide(s) 21: Most memory references are described as confined to one or a few small regions. |
| Q8-035 | written / Recall, ungraded | Ch 8, slide(s) 27, 28: Primary bottlenecks and SMP resource conflicts are explicitly identified. |
| Q9-001 | true-false / Scored original | Ch 9, slide(s) 4, 5, 9: Interfaces connect peripheral devices and CPU/memory. |
| Q9-002 | true-false / Scored original | Ch 9, slide(s) 4, 30: Simultaneous control of several different I/O devices is an explicit controller advantage. |
| Q9-003 | true-false / Scored original | Ch 9, slide(s) 3, 4, 5, 30: I/O timing, speed mismatches and offloading slow operations are central requirements. |
| Q9-004 | true-false / Scored original | Ch 9, slide(s) 6: The device-characteristics table explicitly labels keyboard type Character. |
| Q9-005 | true-false / Scored original | Ch 9, slide(s) 6: The keyboard row explicitly lists Very low data rate. |
| Q9-006 | true-false / Held: ambiguous | The statement does not identify the two keyboard-input categories and the supplied slide text does not resolve them. |
| Q9-007 | true-false / Held: missing-slide | Software interrupts are listed, but the fixed-location subroutine analogy is not fully established in the supplied slide text. |
| Q9-008 | true-false / Scored original | Ch 9, slide(s) 17, 24: Lower-priority interrupts wait for higher-priority service; the nesting example illustrates priorities. |
| Q9-009 | true-false / Scored original | Ch 9, slide(s) 16: The instruction-cycle flow puts an enabled interrupt check after execute. |
| Q9-010 | true-false / Scored original | Ch 9, slide(s) 26: Application requests go through the OS, which uses privileged programmed I/O. |
| Q9-011 | fill-in / Held: ambiguous | The text reports Disk as the accepted fill-in. The absolute “always” statement and distinction from DMA are not established by a direct matching slide passage. |
| Q9-012 | fill-in / Scored as multiple choice | Ch 7, slide(s) 9, 11: The special-purpose register list expands MAR. |
| Q9-013 | fill-in / Scored as multiple choice | Ch 9, slide(s) 14: Interrupt lines are defined as special control lines to the CPU. |
| Q9-014 | fill-in / Scored as multiple choice | Ch 9, slide(s) 17: PCB and saving program context are described together. |
| Q9-015 | fill-in / Scored as multiple choice | Ch 9, slide(s) 26: OS service initiation uses privileged programmed I/O instructions. |
| Q9-016 | fill-in / Scored as multiple choice | Ch 11, slide(s) 21: Supported interfaces allow adding/removing devices without powering down. |
| Q9-017 | fill-in / Scored as multiple choice | Ch 10, slide(s) 48: NIC is explicitly expanded as network interface card. |
| Q9-018 | fill-in / Scored as multiple choice | Ch 9, slide(s) 31: Bus is defined as the physical connection enabling transfers. |
| Q9-019 | fill-in / Scored as multiple choice | Ch 9, slide(s) 31: Each conductor is explicitly called a line. |
| Q9-020 | fill-in / Scored as multiple choice | Ch 9, slide(s) 33: The direction classifications explicitly define full duplex. |
| Q9-021 | multiple-choice / Scored original | Ch 9, slide(s) 13, 15: Interrupts notify the CPU about external events, completion and abnormal conditions. |
| Q9-022 | multiple-choice / Scored original | Ch 9, slide(s) 6: The inspected touchpad row explicitly lists Very low. |
| Q9-023 | multiple-choice / Scored original | Ch 9, slide(s) 6: The inspected flash-drive row explicitly lists Medium to high. |
| Q9-024 | multiple-choice / Scored original | Ch 9, slide(s) 9, 10: Programmed I/O is described as one word per I/O instruction. |
| Q9-025 | multiple-choice / Held: ambiguous | The material calls an interrupt handler a device-driver routine as well. The options contain overlapping handler/driver terminology, so the exact single best key needs the marked quiz. |
| Q9-026 | multiple-choice / Scored original | Ch 9, slide(s) 20: The time-sharing interrupt example connects periodic timer events with scheduling. |
| Q9-027 | multiple-choice / Scored original | Ch 9, slide(s) 26: The OS initiates work with privileged programmed I/O. |
| Q9-028 | multiple-choice / Scored original | Ch 9, slide(s) 25: The three required DMA conditions are listed explicitly. |
| Q9-029 | multiple-choice / Scored original | Ch 9, slide(s) 28, 30: Specialized control for a device and controller responsibilities are described. |
| Q9-030 | multiple-choice / Held: missing-slide | The slides discuss short parallel paths and serial interfaces, but do not establish “virtually every” bus internal to every CPU. |
| Q9-031 | written / Recall, ungraded | Ch 9, slide(s) 14, 21: Interrupt requests and vectored source identification motivate the independently derived bit count. |
| Q9-032 | written / Recall, ungraded | Ch 9, slide(s) 17, 24: The priority rule and multiple-interrupt example support nested context restoration. |
| Q9-033 | written / Recall, ungraded | Ch 9, slide(s) 13, 15, 17: Abnormal CPU events and external/completion events are distinguished. |
| Q9-034 | written / Held: ambiguous | The prompt says “write ... from a disk to memory,” while the annotated answer describes the opposite direction. This needs a direction clarification before it can be marked verified. |
| Q9-035 | written / Recall, ungraded | Ch 9, slide(s) 25, 26: A completion interrupt after autonomous block transfer is explicitly specified. |
| Q9-036 | written / Recall, ungraded | Ch 9, slide(s) 31, 32, 33: Bus characteristics and categorizations enumerate these attributes. |
| Q10-001 | true-false / Scored original | Ch 10, slide(s) 6, 7, 10: The storage hierarchy and SSD/HDD comparison rank these storage categories. |
| Q10-002 | true-false / Scored original | Ch 10, slide(s) 8: Flash memory is explicitly associated with USB drives. |
| Q10-003 | true-false / Recall, ungraded | Chapter 10 Canvas assignment, PDF page 1. Canvas accepted False. Program and erase cycles wear out flash cells, but that mechanism alone does not establish what causes most failures across flash drives. |
| Q10-004 | true-false / Recall, ungraded | Chapter 10 Canvas assignment, PDF page 2. Canvas accepted True for this comparison. Actual capacity depends on how the medium is laid out and recorded, so twofold is an example rather than a universal ratio. |
| Q10-005 | true-false / Scored original | Ch 10, slide(s) 16, 17: Latency is defined as the wait for the correct sector to rotate into position. |
| Q10-006 | true-false / Scored original | Ch 10, slide(s) 19, 23: The enumerated RAID levels extend from 0 through 6. |
| Q10-007 | true-false / Scored original | Ch 10, slide(s) 29, 30: The display examples explicitly contrast 4:3 and 16:9. |
| Q10-008 | true-false / Scored original | Ch 10, slide(s) 38: The active-matrix comparison describes the brighter picture, while passive scanning is dimmer. |
| Q10-009 | true-false / Recall, ungraded | Chapter 10 Canvas assignment, PDF page 3. Canvas accepted False. Sharpness and brightness depend on the particular displays being compared. The label “LED screen” can also describe different display technologies. |
| Q10-010 | true-false / Scored original | Chapter 10 Canvas assignment, PDF page 3. Canvas accepted False. The code sequences depend on the keyboard protocol and the key. There is no universal three-scan-code rule for every key. |
| Q10-011 | fill-in / Scored as multiple choice | Ch 10, slide(s) 3: Peripherals are explicitly classified as input, output and storage devices. |
| Q10-012 | fill-in / Scored as multiple choice | Ch 10, slide(s) 4, 6: The storage hierarchy distinguishes primary memory from peripheral storage. |
| Q10-013 | fill-in / Scored as multiple choice | Ch 10, slide(s) 8: Solid-state flash is defined as nonvolatile electronic integrated-circuit memory. |
| Q10-014 | fill-in / Scored as multiple choice | Chapter 10 Canvas assignment, PDF page 4. A mirror needs two drives that store the same data. Canvas feedback lists both “two” and “2,” even though the supplied attempt marked “two” wrong. |
| Q10-015 | fill-in / Scored as multiple choice | Ch 10, slide(s) 17: Average seek time is explicitly defined as average track-to-track movement time. |
| Q10-016 | fill-in / Scored as multiple choice | Chapter 10 Canvas assignment, PDF page 4. The historical expansion uses “Inexpensive.” Canvas feedback lists both forms, even though the supplied attempt marked “Independent” wrong. |
| Q10-017 | fill-in / Scored as multiple choice | Ch 10, slide(s) 21, 23: Striping is defined by dividing a file segment into blocks on different disks. |
| Q10-018 | fill-in / Scored as multiple choice | Ch 10, slide(s) 28: Linear tape open format is explicitly named. |
| Q10-019 | fill-in / Scored as multiple choice | Ch 10, slide(s) 30: Screen-resolution examples are given as horizontal × vertical pixel counts. |
| Q10-020 | fill-in / Scored as multiple choice | Ch 10, slide(s) 46: RFID is listed as an input technology alongside optical code readers. |
| Q10-021 | multiple-choice / Scored original | Ch 10, slide(s) 3: The peripheral definition explicitly names these three exclusions. |
| Q10-022 | multiple-choice / Scored original | Chapter 10 Canvas assignment, PDF page 5. Canvas accepted Page. In NAND flash, a page is the usual unit for reading or programming data. Erasing typically operates on a larger block of pages. |
| Q10-023 | multiple-choice / Scored original | Ch 10, slide(s) 13: CAV keeps angular rotation fixed; the radius-dependent linear-speed comparison is independently derived. |
| Q10-024 | multiple-choice / Scored original | Ch 10, slide(s) 17: The disk-access timing model separates rotational latency from transfer time; the original PDF shows the half-rotation formula. / Formula transcribed from Assignment 10 PDF, page 6; units clarified. |
| Q10-025 | multiple-choice / Scored original | Ch 10, slide(s) 17: The disk-access timing model distinguishes block transfer from rotational waiting; the original PDF shows the per-sector transfer formula. / Formula transcribed from Assignment 10 PDF, page 6; units clarified. |
| Q10-026 | multiple-choice / Scored original | Ch 10, slide(s) 20, 21, 23: Mirrored read failure recovery and parity protection demonstrate reliability benefits. |
| Q10-027 | multiple-choice / Scored original | Chapter 10 Canvas assignment, PDF page 7. Canvas accepted Data streaming. LTO tape is designed to read or write a continuous stream as the tape moves past the head. |
| Q10-028 | multiple-choice / Scored original | Chapter 10 Canvas assignment, PDF page 7. Canvas accepted OpenGL. It is a graphics API for rendering 2-D and 3-D graphics, maintained through the Khronos Group. |
| Q10-029 | multiple-choice / Scored original | Ch 10, slide(s) 40, 42: The charged-drum, toner, transfer and fusing sequence is explicitly described. |
| Q10-030 | multiple-choice / Scored original | Ch 10, slide(s) 48: Medium access control protocols are explicitly named and defined. |
| Q10-031 | written / Recall, ungraded | Ch 10, slide(s) 4, 6: The hierarchy distinguishes primary working memory from storage devices. |
| Q10-032 | written / Recall, ungraded | Ch 10, slide(s) 9, 10: The SSD/HDD tradeoff names cost per byte, and flash wear-leveling addresses endurance. |
| Q10-033 | written / Recall, ungraded | Chapter 10 Canvas assignment, PDF page 8. Multiply 120,000 tracks per surface × 4,000 sectors per track × 4 surfaces × 512 bytes per sector to get 983,040,000,000 bytes. Canvas feedback rounds the binary result to 916 and labels it GB. The attempt did not show a grade for this item. |
| Q10-034 | written / Recall, ungraded | Ch 10, slide(s) 20: Alternate blocks read from mirrored drives are combined, with ideal gain related to drive count. |
| Q10-035 | written / Recall, ungraded | Ch 10, slide(s) 36, 38: The active/passive matrix comparison specifies per-cell versus row/column control and brightness. |
| Q10-036 | written / Recall, ungraded | Ch 10, slide(s) 46: Barcode and QR readers are explicitly grouped as input devices; the supplied feedback gives their dimensional contrast. |
| Q11-001 | true-false / Held: ambiguous | “Relatively few” has no workload or comparison, and the supplied slides do not establish a numeric MIPS requirement. |
| Q11-002 | true-false / Scored original | Ch 11, slide(s) 11: The basic component list explicitly allows CPU or CPUs. |
| Q11-003 | true-false / Scored original | Ch 11, slide(s) 18: PCI Express is explicitly described as serial, bidirectional and point-to-point. |
| Q11-004 | true-false / Held: ambiguous | The prompt says “decks,” while the matching material says hubs. Correcting that typo would change the literal True/False statement. Keep the original and seek the marked key or an agreed correction. |
| Q11-005 | fill-in / Held: missing-slide | MIPS is identifiable from the quiz answer text, but its expansion is not established in the supplied slide text. |
| Q11-006 | fill-in / Held: missing-slide | The quiz supplies accepted wording, but the broad performance claim lacks a direct matching slide statement or quantitative comparison. |
| Q11-007 | fill-in / Held: missing-slide | The provided accepted VLSI expansion has no direct match in the supplied slides. |
| Q11-008 | fill-in / Held: missing-slide | The provided SoC expansion has no direct match in the supplied slides. |
| Q11-009 | fill-in / Scored as multiple choice | Ch 11, slide(s) 8, 11: The physical motherboard interconnection is explicitly called the backplane/system bus. |
| Q11-010 | fill-in / Scored as multiple choice | Ch 11, slide(s) 19: The historical USB-3 description explicitly gives up to 10 Gb/s. |
| Q11-011 | fill-in / Scored as multiple choice | Ch 11, slide(s) 19: The host/hub topology and hub connection points show the hierarchy. |
| Q11-012 | fill-in / Scored as multiple choice | Ch 11, slide(s) 21: The interface features explicitly include adding/removing devices without powering down. |
| Q11-013 | fill-in / Scored as multiple choice | Ch 11, slide(s) 20: The historical Thunderbolt description gives up to 10 Gb in each direction. |
| Q11-014 | fill-in / Held: missing-slide | The quiz text gives 50 meters, but the optical cable distance is absent from the supplied slide text. |
| Q11-015 | fill-in / Scored as multiple choice | Ch 11, slide(s) 22: The separate channel processor and channel control words are explicitly described. |
| Q11-016 | fill-in / Scored as multiple choice | Ch 11, slide(s) 18: PCI Express is described as the predominant PC backplane interface in the supplied historical material. |
| Q11-017 | fill-in / Scored as multiple choice | Ch 10, slide(s) 3: Peripheral connection through ports/interfaces is explicitly identified. |
| Q11-018 | fill-in / Scored as multiple choice | Ch 11, slide(s) 16: Device driver is explicitly defined as software controlling I/O devices. |
| Q11-019 | fill-in / Scored as multiple choice | Ch 11, slide(s) 22: Channel control words are explicitly named as the channel’s I/O program. |
| Q11-020 | multiple-choice / Scored original | Ch 11, slide(s) 8: Motherboard is explicitly defined as the board holding the CPU and related components. |
| Q11-021 | multiple-choice / Held: missing-slide | The slides illustrate system integration but do not explicitly define the required word Synergy. |
| Q11-022 | multiple-choice / Scored original | Ch 11, slide(s) 11: The basic interconnection description explicitly names the system bus. |
| Q11-023 | multiple-choice / Scored original | Ch 11, slide(s) 13, 15: The memory bridge is explicitly labeled Northbridge in the generalized configuration. |
| Q11-024 | multiple-choice / Scored original | Ch 11, slide(s) 18: Each two-way PCI Express bus is explicitly called a lane. |
| Q11-025 | multiple-choice / Scored original | Ch 11, slide(s) 13, 15: The I/O bridge is explicitly identified as Southbridge. |
| Q11-026 | multiple-choice / Held: missing-slide | DisplayPort’s intended display application is not established in the supplied slides. |
| Q11-027 | multiple-choice / Scored original | Ch 11, slide(s) 13, 16: The generalized configuration shows SATA connections from the disk controller to DVD and hard-disk devices. |
| Q11-028 | multiple-choice / Scored original | Ch 11, slide(s) 21: Isochronous is explicitly defined as delivery at regular intervals. |
| Q11-029 | multiple-choice / Held: conflict | The prompt asks for a serial SCSI version, but the options include iSCSI and omit SAS. iSCSI is not simply another name for SAS. The copied text loses the chosen option, and the slides do not resolve this malformed item. |
| Q11-030 | multiple-choice / Scored original | Ch 11, slide(s) 10, 22: Channel subsystem architecture is explicitly associated with mainframes and separate I/O processing. |
| Q11-031 | written / Held: missing-slide | The feedback lists PCI, AGP and PCI-X, but the complete predecessor list is not established by the supplied slides. |
| Q11-032 | written / Held: missing-slide | The feedback identifies external storage, but eSATA is not explicitly described in the supplied slides. |
| Q11-033 | written / Recall, ungraded | Ch 11, slide(s) 13, 15: The generalized configuration explicitly separates memory and I/O bridges. |
| Q11-034 | written / Held: missing-slide | USB packet timing is present, but the complete PCIe/USB network-protocol comparison and PCIe switch behavior are not established in the supplied slide text. |
| Q11-035 | written / Recall, ungraded | Ch 11, slide(s) 15, 16: The interface lists include USB, SCSI and SATA, with Thunderbolt in the I/O hierarchy examples. |
| Q12-001 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-002 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-003 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-004 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-005 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-006 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-007 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-008 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-009 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-010 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-011 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-012 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-013 | true-false / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-014 | fill-in / Recall, ungraded | Independently checked study answer. No marked key supplied. |
| Q12-015 | fill-in / Scored as multiple choice | Independently checked study answer. No marked key supplied. |
| Q12-016 | fill-in / Scored as multiple choice | Independently checked study answer. No marked key supplied. |
| Q12-017 | fill-in / Scored as multiple choice | Independently checked study answer. No marked key supplied. |
| Q12-018 | fill-in / Scored as multiple choice | Independently checked study answer. No marked key supplied. |
| Q12-019 | fill-in / Scored as multiple choice | Independently checked study answer. No marked key supplied. |
| Q12-020 | fill-in / Scored as multiple choice | Independently checked study answer. No marked key supplied. |
| Q12-021 | fill-in / Scored as multiple choice | Independently checked study answer. No marked key supplied. |
| Q12-022 | fill-in / Scored as multiple choice | Independently checked study answer. No marked key supplied. |
| Q12-023 | fill-in / Scored as multiple choice | Independently checked study answer. No marked key supplied. |
| Q12-024 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-025 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-026 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-027 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-028 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-029 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-030 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-031 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-032 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-033 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-034 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-035 | multiple-choice / Scored original | Independently checked study answer. No marked key supplied. |
| Q12-036 | written / Recall, ungraded | Independently checked study answer. No marked key supplied. |
| Q12-037 | written / Recall, ungraded | Independently checked study answer. No marked key supplied. |
| Q12-038 | written / Recall, ungraded | Independently checked study answer. No marked key supplied. |
| Q12-039 | written / Recall, ungraded | Independently checked study answer. No marked key supplied. |

## Source fingerprints

| File | SHA-256 of supplied UTF-8 file |
| --- | --- |
| Chapter 8.txt | f1817902699574588cd846c5f36915b6db0dfa9bea93f5f85c49b3d57a9a42a3 |
| Chapter 9.txt | ef3263850a813796717ed288a522f8f17e380b7796c4cf0cc7872a61662ffc25 |
| chapter 10.txt | 37bb94dc8272f1000374b037b980186a7803b934b6c7c2fb3d3b42d45a673e6e |
| chapter 11.txt | c266bddcc8f56272f87919865a7744f7b3a1aa4a8c958e0df3a4e38334d5d4e5 |

## Remaining source requests

A marked PDF/HTML export that preserves selected/correct options would provide stronger key evidence than copied text. Chapter 8 Q8 and Q12 now show the Canvas-expected answers as ungraded recall because the wording leaves room for interpretation. Particularly useful clarifications are Chapter 9 Q6/Q25/Q34, and Chapter 11’s “decks” and serial-SCSI items. Some other items need matching slide content or another explicit course source; they are listed individually above. No Chapter 7 quiz export has been imported yet.

Regenerate with `npm run quizzes:report`. Reimport only with the four original source files using `npm run quizzes:import -- <source-directory>`. The runtime does not depend on those files.
