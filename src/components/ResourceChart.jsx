import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const tooltipStyle = { contentStyle: { background: '#172033', border: '1px solid #33425a', borderRadius: 8, color: '#e6edf7', fontSize: 10 } };

export default function ResourceChart({ title, description, series, unit = '%', colors = ['#3b82f6'], domain, height = 215 }) {
  const keys = Object.keys(series);
  const length = Math.max(0, ...keys.map((key) => series[key].length));
  const data = Array.from({ length }, (_, index) => {
    const point = { time: index === length - 1 ? 'Now' : `${length - index - 1} samples ago` };
    keys.forEach((key) => { point[key] = series[key][index]; });
    return point;
  });

  return (
    <article className="platform-panel monitoring-chart-panel">
      <div className="platform-panel-header"><div><h2>{title}</h2><p>{description}</p></div></div>
      {data.length ? (
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -20 }}>
            <CartesianGrid stroke="#29364a" strokeDasharray="4 5" vertical={false} />
            <XAxis dataKey="time" tick={{ fill: '#8292a9', fontSize: 8 }} axisLine={false} tickLine={false} minTickGap={25} />
            <YAxis domain={domain || [0, 'auto']} tick={{ fill: '#8292a9', fontSize: 8 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}${unit}`} />
            <Tooltip {...tooltipStyle} formatter={(value, name) => [`${Math.round(value * 10) / 10}${unit}`, name]} />
            {keys.map((key, index) => <Line key={key} type="monotone" dataKey={key} name={key} stroke={colors[index % colors.length]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} connectNulls={false} />)}
          </LineChart>
        </ResponsiveContainer>
      ) : <div className="chart-placeholder">No telemetry is available for this metric.</div>}
    </article>
  );
}
