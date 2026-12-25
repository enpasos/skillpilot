Verdict: confirmed

Edition: sha256:a9ff48d5f716d7b5d0c0f7e5eb071a084fce7fae6bd21c6fc2996a16a30848c4

Path:
- Goal 1: transition graph with loops and source-based fractions; example and exercise correct.
- Goal 2: state vector and transition matrix in the column convention; example and exercise correct.
- Goal 3: matrix-vector product as contributions per destination; example and exercise correct.
- Goal 4: conditions of a stochastic matrix (same states, nonnegative, column sums 1); example and exercise correct.
- Goal 5: estimating a model from counts, its assumptions and reconstructing flows; example and exercise correct.

Closing task:
- A: goals 1 and 5; transfer: infer the return flow from unchanged counts.
- B: goal 2; transfer: reverse the order of the states.
- C: goal 3; transfer: apply a changed rule with equal percentages to unequal stocks.
- D: goal 4; transfer: reject an approval based on row sums.
- E: goal 5; transfer: reconstruct shares from a net change and a ratio, then reject a prediction under a new rule.

Must fix: none.

Should improve:
- none that blocks learners.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:46090f674dda715fd65b42f92f58af2da94575123a4ca29cfb7f642e1c90a9b3 with this one. Only five picture descriptions are new. I compared them with the goals, the column convention of the lessons and closing task D. The stochastic-matrix picture has since been replaced: it now uses the column convention of the lessons (current state in the columns, next state in the rows), clearly labelled, with all three column sums equal to 1.0.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:7c23c2b46b18fa90d501aa6ef541fec0811edd617892bcdc326b7d58850c7a51 with this one. New picture and description for the stochastic-matrix goal; opened the image, which now shows the column convention and matches the description. Column sums 0.6+0.4+0.0, 0.2+0.5+0.3 and 0.1+0.0+0.9 are each 1.0, consistent with the lesson and rubric D; the records' statement that the picture uses the row convention is no longer true and is replaced.

Edition change of 23 December 2026: an independent reader (Claude Sonnet 5.6) who had no part in the block compared the former edition sha256:4d3882ce7ebd8e94458c7f01d51d6172393e239a63889fbd53473a7a0ca92c17 with this one. Goal 3 now limits the reading as a new state vector to transition processes. Lesson 3 (54+16=70, 18+32=50) and the workshop exercise are transition processes and closing C computes and reads a new distribution, so the records stay true.

Last reading of 25 December 2026, edition sha256:f415a041a7991ea6a332d743518ef58880e70c3f05ad38c14b298d97666b8734: an independent reader (Claude Opus 5.6) who had no part in the block read it completely in German and English, with its pictures and the closing task. I recomputed all five lessons and exercises, among them 54 + 16 = 70 and 18 + 32 = 50 for bus and bike, the workshop that returns to 44 and 66, the column sums 7/12 + 5/12 and 1/3 + 2/3, the reading group with 12 switches to paper and 8 to a screen, and the lunch exercise with 18/54 = 1/3 and 65/78 = 5/6. The closing task gives 1/4, 3/4, 3/8 and 5/8 in A, the start (104, 168) in B, 120 and 152 with the sum 272 in C, the column sums 18/16 and 14/16 in D, and 35 chairs in and 42 out with 5/13 and 3/11 in E. Every question is scored, the numbers scored as the detail of E come up in the derivation of the matrix, and a learner without one core reaches 12 of 15 against the pass mark 12.5. Only the English texts of the five pictures are new, and I compared them with the pictures, for example 72, 55 and 43 out of 170 people, 65 and 35, and 0.75 and 0.25 after one step. The records hold because path, task and rubric are unchanged, the basic-course goals 8d893e63 and 33c6e64c still sit only in block ca710fe1, and part A of a3ab424b still asks which north masses are possible.

Edition sha256:a9ff48d5f716d7b5d0c0f7e5eb071a084fce7fae6bd21c6fc2996a16a30848c4: an editor decided about the findings of that reading (0 to be fixed, 2 suggestions) and of an earlier cross-check of the closing tasks, and corrected the texts. Another independent reader (Claude Opus 5.6) checked every changed passage. I solved part E from the task alone: the hall falls from 154 to 147, so with five chairs in and six out the exchange happened seven times, 35 chairs went in and 42 went out, and the switching fractions are 35/91=5/13 and 42/154=3/11. The new opening of E fits the rule that no chair is added or lost during a move, and it now asks for the two numbers of chairs that its detail has always scored, without giving the seven away. I also recomputed parts A to D (1/4 and 3/8, the new distribution 120 and 152 with total 272, column sums 9/8 and 7/8), so the five parts still give 15 marks and one missing part leaves 12, below 12.5. In the picture of the stochastic matrix the columns read 0.6, 0.4, 0.0, then 0.2, 0.5, 0.3, then 0.1, 0.0, 0.9, as both texts say, and the semicolons now separate the German decimals; the records describe E as a reconstruction from a net change and a ratio, which is still true.
