import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ChartComponent = ({ config, className = 'w-full h-64' }) => {
    // A default config for demonstration if none is provided
    const defaultConfig = {
        data: [
            { name: 'Category 1', value: 400 },
            { name: 'Category 2', value: 300 },
            { name: 'Category 3', value: 200 },
            { name: 'Category 4', value: 278 },
            { name: 'Category 5', value: 189 },
        ],
        bars: [{ dataKey: 'value', fill: '#8884d8' }]
    };

    const chartConfig = config || defaultConfig;

    return (
        <div className={className}>
            <ResponsiveContainer>
                <BarChart data={chartConfig.data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#333', border: 'none' }} 
                        labelStyle={{ color: '#fff' }} 
                    />
                    <Legend />
                    {chartConfig.bars.map(bar => (
                        <Bar key={bar.dataKey} dataKey={bar.dataKey} fill={bar.fill} />
                    ))}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default ChartComponent;
