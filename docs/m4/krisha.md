# M4 Research – Recharts and DecadeChart

**Author:** Krisha Kandoi
**Project:** MovieHub
**Issue:**#144

## 1. What is Recharts?

The Recharts is a React library it used to turn the data into visual charts, such as bar charts, line charts and the pie charts. It provides reusable chart components, making it easier to create interactive and responsive charts without building them from scratch.

## 2. How Recharts Works

Recharts works by taking JavaScript data and passing it into chart components such as BarChart and LineChart. It uses SVG (Scalable Vector Graphics) to draw bars, lines and other chart elements on the screen. When the data changes, React automatically updates the chart.

## 3. ResponsiveContainer

ResponsiveContainer automatically adjusts the chart's size based on the available space. It helps charts fit different screen sizes, such as desktops, tablets and mobile phones, without manually changing their dimensions.

## 4. D3 Scales

D3 scales convert numerical data into visual positions and sizes on a chart. For example, a higher movie count creates a taller bar, while a higher rating places a point higher on the line chart.

## 5. My Individual Contribution

My contribution was implementing the DecadeChart in MovieHub using Recharts are in composedChart, BarChart, Line Chart, Two Y Axes, Empty data, and Missing Rating 

## 6. Why Recharts Instead of D3?

Recharts is easier to use because it provides ready-made React components. D3 requires more manual coding to create charts. We chose Recharts because it saves development time, requires less code and works well with our React application.

## 7. Testing

- Empty-state test: Passed.
- One-bar-per-decade test: Passed.
- Manual verification on the /stats page: Passed.

## 8. References

- https://recharts.github.io/
- https://recharts.github.io/en-US/api/ComposedChart/
- https://recharts.github.io/en-US/api/ResponsiveContainer/
- https://d3js.org/d3-scale





