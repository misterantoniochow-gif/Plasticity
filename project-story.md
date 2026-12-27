## Inspiration

A handwritten 7 becomes a 4 without a single pixel changing. The only thing that changed was the network looking at it.

Plasticity grew out of a question about recovery. If a network loses the ability to recognize a digit, does it need to learn new features, or could it learn to use the information it still has?

## What it does

Plasticity is a browser lab where you can disable parts of a trained neural network and watch it learn again. Rotate the 3D brain, draw a digit, or use the included test examples. Disable one neuron, a group of neighbors, or a random fraction of the network.

In the default experiment, disabling 72 of 96 hidden units makes the model misread that 7. Accuracy across 1,797 test digits drops from 95.9% to 55.3%. Those 72 units stay offline throughout recovery.

## The neuroscience connection

One idea behind neural plasticity is that changes in the strength of surviving connections can support learning. Plasticity turns that idea into an experiment with two copies of the same damaged classifier.

- **Output only** keeps the surviving feature detectors fixed. The model can change how it combines their signals to choose a digit.
- **Full retraining** also lets those detectors change which pixel patterns they respond to.

The 3D brain is an illustration. Each large node shows a real artificial neuron’s activation, and the Weights view shows the actual numerical changes. The experiment cannot predict how a person would recover from an injury.

## How it works

A JavaScript neural network takes 64 pixel values from an 8 × 8 image, passes them through 96 ReLU units, and produces probabilities for ten digits. It trains on 3,823 examples from the UCI Optical Recognition of Handwritten Digits dataset. The test writers are different from the training writers.

Both copies train for 12 more passes over the same examples in the same order. The browser runs the calculations locally. You can inspect the weights, export the results, or train the model from scratch.

## Challenges

A rising accuracy curve alone cannot tell you what changed. To make the comparison fair, both strategies start with identical surviving weights. A verification script checks that the disabled weights stay fixed and that output-only training leaves every input weight untouched.

## What surprised me

The model could read the 7 again even when it could only change the final layer. In the default run, output-only training reached 93.3% and full retraining reached 96.0%.

A separate script tested ten patterns of 75% damage, including the demo pattern. Accuracy immediately after damage ranged from 28.2% to 63.8%. After retraining, output-only averaged 93.6% and full retraining averaged 95.8%. Full retraining scored higher in all ten comparisons.

That suggests the surviving units still carried useful information even when the network made frequent mistakes. These trials used one trained network and one test set. A good next test would repeat the comparison with independently trained networks.

## Why it matters

Students can predict which strategy will work better, run the experiment, and point to the exact weights that changed. A classroom only needs a browser. No account, server, or machine learning setup is required.

## Credits and AI assistance

I chose the Plasticity concept and directed the visual redesign. I used OpenAI ChatGPT and Codex for brainstorming, code generation, the 3D visualization, testing, analysis, and submission materials. The app uses native JavaScript and Canvas. Python and Node.js build the app, Playwright was used for browser testing and demo capture, and FFmpeg encoded the video.

Data from E. Alpaydin and C. Kaynak, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI Machine Learning Repository (1998), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original split was preserved and the pixel values were repacked and normalized.
