import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

interface EmotionData {
  emotion: string;
  value: number;
}

interface EmotionChartCardProps {
  data: EmotionData[];
}

const BAR_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--chart-6))",
  "hsl(var(--chart-7))",
];

const chartConfig = {
  value: { label: "Porcentaje" },
} satisfies ChartConfig;

export default function EmotionChartCard({ data }: EmotionChartCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Emoción Destacada</CardTitle>
        <CardDescription>Distribución porcentual por emoción</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[240px] w-full"
        >
          <BarChart data={data} layout="vertical" margin={{ left: 8 }}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" dataKey="value" hide domain={[0, 100]} />
            <YAxis
              type="category"
              dataKey="emotion"
              tickLine={false}
              axisLine={false}
              width={80}
              className="capitalize text-xs"
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value) => `${value}%`}
                />
              }
            />
            <Bar dataKey="value" radius={4}>
              {data.map((entry, index) => (
                <Cell
                  key={entry.emotion}
                  fill={BAR_COLORS[index % BAR_COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
