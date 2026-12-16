# M4 research notes, Swhaib

# What it is 
Recharts is a charting library for React that is used to turn data into visual charts, such as bar, line, and pie charts. It is built using React and D3 and allows developers to create charts using reusable components instead of building them from scratch. It uses SVG to display charts, only relies on a few D3 submodules, and is released under the MIT license.

# ARIA
ARIA stands for Accessible Rich Internet Applications and is used to make web content more accessible to people using assistive technologies, such as screen readers. It provides additional information about elements, such as their role, name, and state.

# Contrast
Contrast refers to the difference in brightness between text and its background, making content easier to read. WCAG requires a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text. Meaningful graphical elements and interface components should also have at least a 3:1 contrast ratio against adjacent colours.

# Recharts' accessibilityLayer
accessibilityLayer is a Recharts feature that improves chart accessibility for keyboard users and people using screen readers.
When enabled, it adds ARIA labels, roles, and keyboard navigation, allowing users to move between chart data points using the arrow keys.
It is enabled by default in Recharts 3 and later, but disabled by default in version 2.

# Contribution 
I implemented ARIA, contrast, not relying on colour, and Recharts' accessibilityLayer

# References
https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA10
https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html
https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html
https://recharts.github.io/en-US/api/
https://github.com/recharts/recharts/wiki/Recharts-and-accessibility
