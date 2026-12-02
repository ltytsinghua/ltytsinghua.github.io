---
title: "AI Landau, Sub-project 1: From Experimental Data to Crystal Symmetry and Structural Phase Transitions"
title_zh: "AI Landau 子项目一：从实验数据到晶体对称性与结构相变"
excerpt: "The first concrete sub-project of the AI Landau idea: an agent that reads diffraction, spectroscopy and response data, infers the space group and order parameters of a structural phase transition, and predicts further experiments, with a layered verifier at the core."
collection: physics2ai
section: physics-x-ai
permalink: /physics-to-ai/ai-landau-structural-transitions/en/
listed: false
lang_alt_url: /physics-to-ai/ai-landau-structural-transitions/
lang_alt_label: "中文"
date: 2026-12-02
lang: en
tags:
  - physics-x-ai
  - landau-theory
  - structural-phase-transition
  - verifier
---

> Status: design stage; comments welcome. The overall idea is described in [Teaching AI to Build Ginzburg–Landau Theories from Experiments](/physics-to-ai/ai-ginzburg-landau/) (in Chinese).

## 1. Where this fits

In the [overall idea](/physics-to-ai/ai-ginzburg-landau/), I want AI to learn how a phenomenologist works. A theoretical physicist does not need to go into the lab: by reading papers and looking at data and figures, they can build a theory, and then take it back to compare and discuss with experiment. Seen this way, teaching AI to do phenomenological theory is entirely feasible: its inputs are the same as the theorist's, namely the literature and the data.

That said, phenomenological theory as a whole spans many fields and directions, and the data, theoretical tools and experimental checks differ greatly between them. Superconductivity calls for resistivity and the superconducting gap; structural transitions call for diffraction, Raman and similar probes. So I plan to reduce the project to smaller subfields: first test whether each subfield can be made to work end to end, training a series of expert agents, one per subfield, and then see whether combining them can extend the physics ability of AI.

After some thought, I believe the most tractable subfield is **structural phase transitions in crystals**, so that is where I start.

## 2. Why structural transitions first

**1. Clean data and theoretical tools, with well-defined inputs and outputs.**

- **Mature theoretical tools.** The 230 space groups of crystals were completely classified by the end of the 19th century and are thoroughly familiar to physicists. Their irreducible representations are also fully tabulated and implemented in software (e.g. the Bilbao Crystallographic Server and ISOTROPY), which can be used directly for symmetry analysis and checking.
- **Well-defined inputs and outputs.** Which space group the low-temperature phase has, which irrep the primary order parameter belongs to, whether the transition can be continuous: most of these questions have clear, discrete answers that can be checked automatically.
- **Clean measurements.** Diffraction gives structural data in a strictly standardized format (CIF), and large structural databases exist.
- **Easy to synthesize data.** Given a crystal structure, one can compute its diffraction pattern and its Raman and IR selection rules; combined with a Landau free energy, the temperature dependence of the order parameter and of various responses follows as well. This is key for both data generation and verification (Section 6).

**2. Crystal structure matters physically.**

Crystal structure and electronic structure are, in a sense, the starting point of condensed matter physics. Crystal structure is closely tied to almost every property of a solid:

- **Mechanical properties**: elastic constants and their anisotropy are constrained by crystal symmetry; the behavior of shape-memory alloys comes from a martensitic transition.
- **Thermal properties**: the lattice determines the phonon spectrum, which in turn determines specific heat, thermal conductivity and thermal expansion.
- **Electrical and optical properties**: piezoelectricity and second-harmonic generation can occur only in crystals without inversion symmetry, and ferroelectricity further requires a polar crystal.
- **Electronic structure**: crystal symmetry dictates band degeneracies and selection rules, and underlies the topological classification of bands.

Crystallography is indispensable for anyone who wants to be an expert in condensed matter physics, and the first step in studying a material is usually to pin down its structure.

## 3. The task

Books, papers and knowledge on crystallography have very likely made it into the training data of language models. But this knowledge is mostly textual: given the name of a material, an AI may well recall its space group and physical properties. That is not the situation a phenomenologist faces, nor the situation when a new material is discovered experimentally. There, the structure is not handed to you; conclusions have to be drawn from figures and experimental data.

The same is often true for students. An ordinary student may know the basics of group theory and solid-state physics, yet be far from an expert in crystallography or solid-state physics: faced with a split diffraction peak or a soft Raman mode, they may not be able to tell what structural change lies behind it.

So the task we want to achieve is to **have AI work like an experienced solid-state physicist**: analyze the experiments, construct a theory, and predict the results of further measurements.

- **Input**: basic experimental measurements, for example powder diffraction and Raman spectra at different temperatures. The structure is not given.
- **Output**:
  1. Structure: the space groups of the high- and low-temperature phases, the irrep of the primary order parameter, and the secondary order parameters;
  2. Theory: a symmetry-allowed Landau free energy, including the couplings between order parameters;
  3. Predictions of properties beyond the structure: which elastic constant softens, whether the dielectric constant diverges, whether a ferroelectric polarization appears, how large the specific-heat jump is, how many domain types form, together with the corresponding predicted curves.

Group-theory tools can do the computation, but only once you already know what to ask, for example once you already know the low-temperature structure. Here they only **check** the AI's answer; they do not make the judgment for it. What has to be learned is the step from phenomena to order parameters, and the distinction between primary and secondary order parameters. In hybrid improper ferroelectrics (the Ca₃Ti₂O₇ family), for example, the polarization is not the primary order parameter; it is induced by a trilinear coupling to two octahedral rotation modes.

## 4. Architecture

The system has four layers:

| Layer | Role | Implementation |
|---|---|---|
| Reading | Turn figures or raw data into a structured **feature report**: peak positions, splittings, superlattice peaks, soft-mode frequencies, jumps, divergences, hysteresis, each with an uncertainty | A vision model handles layout (which axis is which, which curve belongs to which sample); conventional algorithms handle the numbers (digitization, peak finding, fitting, indexing) |
| Reasoning | Propose candidate space groups and order parameters from the feature report, keep several hypotheses alive, and eliminate them against the data | A frontier LLM running as an agent |
| Computation | Compute observables from a candidate: diffraction patterns, selection rules, free-energy minima, phase diagrams, response functions | Group-theory software, forward simulation, numerical solvers |
| Verification | Judge the candidate theory and decide whether to revise or stop | A layered verifier (Section 5) |

**Design principle: decouple figures from theory, and let programs connect the two.**

The AI reasons only in text and formulas; it neither draws conclusions directly from images nor draws plots itself. Conversion between figures and theory is handled by deterministic programs, in both directions:

- **Input direction: figure → feature report → reasoning.** The reading layer first extracts the key information in a figure into a list, for example "a diffraction peak splits into two below 105 K", "a new peak appears below 105 K", "the frequency of a Raman mode goes to zero as 105 K is approached", and then reasons from the list. If a conclusion is wrong, one can then tell whether the figure was misread or the physics was misreasoned, and reading and reasoning can be improved and tested separately. If the AI cannot read a figure well, a person can write the list by hand, and the reasoning that follows is unaffected.
- **Output direction: theory → computation → figure.** The AI gives only the space group, order parameters, free energy and parameters; predicted curves are computed and plotted by programs from that theory. Only the theory itself needs to be evaluated, and the formulas and the curves can never disagree.

Image processing and physical reasoning are different abilities; once they are separated, each part can be checked on its own.

## 5. The verifier

I see this as the core of the project. Whether the AI is used as an agent with search or eventually trained, everything depends on judging how good a theory is. Mathematical reasoning has advanced quickly in recent years largely because "check the final answer" is simple and reliable. Physical theories have no such simple criterion, so the verifier itself needs careful design.

There are three layers of checks.

**1. Hard constraints: is the theory mathematically consistent?**

This layer is the easiest to judge, and is checked entirely by programs:
- Is the free energy invariant under the parent symmetry group?
- Is it bounded below, i.e. thermodynamically stable?
- Are the dimensions right?
- Is the claimed order of the transition consistent with the Landau condition (absence of cubic invariants) and the Lifshitz condition?
- Is the low-temperature space group actually a subgroup that the irrep can induce?

Failing any of these gives a score of zero.

**2. Simplicity: the simpler the theory, the better**

Between theories that explain the same phenomena, the simpler one is better; this is a basic criterion physicists use to judge phenomenological theories. Quantifiable measures include:
- the number of order-parameter components and kinds of order parameters;
- the number of terms in the free energy and the order of the expansion;
- the number of free parameters.

There is another reason to include this: if only agreement with experiment is rewarded, the AI easily learns to fit by piling up parameters. A simplicity score directly counters this.

**3. Physical results: do the predictions agree with experiment?**

Predicted curves are computed from the theory and compared with experiment. Two points matter here.

First, **distinguish fitting from prediction**. Fix the parameters with some observables, then predict others **without adding new parameters**, ideally observables of a different kind, e.g. fixing parameters from diffraction and predicting the dielectric or elastic constants.

Second, **compare features, not whole curves**. Landau theory is a mean-field theory and is inaccurate near the critical point by construction (it gives $$\beta=1/2$$, for instance), and experimental curves also contain backgrounds unrelated to the transition. Requiring the whole curve to match would penalize a correct Landau theory. So the same approach as the reading layer in Section 4 is used: **extract features** from both the predicted and the experimental curves, and compare them item by item. Features are grouped by robustness, with decreasing weight:

| Tier | What is compared | Examples |
|---|---|---|
| A | Structural predictions | Space group, number of phases in the phase diagram, order of the transition, selection rules, domain types |
| B | Semi-quantitative relations | Specific-heat jump, Ehrenfest relations, ratios between different observables, signs of slopes |
| C | Whole curves | Full temperature dependence of an order parameter or a peak intensity |

Some judgments cannot be made by comparing features, such as whether the choice of order parameter is reasonable or whether the omitted terms are justified. For these, **human experts are brought in**: they grade by a rubric and point out problems. Later, this expert data can be used to train a "reviewer" model and reduce the reliance on human effort.

## 6. Data

Two kinds of data, with different roles:

- **Synthetic data**: pick a parent space group and an irrep at random, generate the distorted low-temperature structure, and simulate various "experimental data" from it; the AI then has to infer the structure and order parameters from the data. The answer is known exactly, the amount of data is unlimited, and the difficulty can be controlled (for example, the number of order-parameter components or the number of simultaneously frozen modes). Starting from real materials in structural databases keeps it closer to practice than purely random structures. Synthetic data are output in a standard format, either as numerical data or as plots in a single standard style.
- **Real cases**: for evaluation. The main difficulty is that the AI may have seen the conclusions for these materials and simply recall them, so **material names and chemical formulas are hidden** and only the data are given. Recently published materials and disguised versions of classic cases are preferred.

## 7. How this differs from existing work

There is a body of work using neural networks to classify crystal systems or space groups from powder diffraction patterns, mostly as classifiers for a single type of data. This project differs in two ways:

- **Joint reasoning over several types of data**: diffraction, spectroscopy and macroscopic responses are considered together, as physicists actually do in research.
- **The output is a theory, not just a label**: order parameters and a free energy that make further, testable predictions, with a reasoning process that can be inspected.

## 8. Roadmap

1. **Pilot test**: take a small number of cases with known answers, including real cases compiled from the literature and synthetic cases built by hand with existing software (e.g. VESTA, GSAS-II, ISODISTORT). Give the experimental data directly to existing LLMs without any specialized tools, and see where they fail: reading numbers, choosing the order parameter, or writing coupling terms. This decides what to prioritize next.
2. **Standardized computational tools**:
   - constructing GL theories: generating symmetry-allowed invariants and minimizing the free energy;
   - forward simulation: computing diffraction patterns and Raman selection rules from a structure, and response functions from a free energy;
   - figure reading and feature extraction.
3. **Test set**: use these programs to generate synthetic cases in bulk, compile real cases alongside, and assemble a test set with known answers.
4. **Verifier**: build the three layers of checks in Section 5 from these tools, and use the test set to check how accurately it judges.
5. **Agent**: a generate–verify–revise loop that keeps several hypotheses alive, evaluated on the test set.
6. **Training data and model training**: agent trajectories that pass verification become training data; the failures show which abilities are missing, and guide whether and how to train.

The steps build on each other: the pilot test decides which tools come first; the tools both generate the test set and serve as the building blocks of the verifier; the verifier is the core of the agent loop; and running the agent produces training data. In practice the steps iterate. For example, if building the verifier reveals a missing computation, we go back to step 2 and add it.

## 9. Beyond

Once structural transitions work, the same framework can extend to other subfields, such as magnetic structures and magnetic space groups, and superconductivity. They share the same logic of symmetry, order parameter, free energy and prediction; what changes is mainly the type of data and the checks.

The longer-term questions are whether, once tools and verifiers accumulate across subfields, they can be combined into a more general system for physical reasoning, and whether this can further improve the physics ability of AI itself. These are left for future exploration.
