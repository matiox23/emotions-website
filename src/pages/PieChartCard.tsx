import { Cell, Pie, PieChart } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

interface PieChartCardProps {
  maleStudents: number;
  femaleStudents: number;
}

const chartConfig = {
  value: { label: "Estudiantes" },
  Hombres: { label: "Hombres", color: "hsl(var(--chart-1))" },
  Mujeres: { label: "Mujeres", color: "hsl(var(--chart-2))" },
} satisfies ChartConfig;

export default function PieChartCard({
  maleStudents,
  femaleStudents,
}: PieChartCardProps) {
  const data = [
    { name: "Hombres", value: maleStudents, fill: "var(--color-Hombres)" },
    { name: "Mujeres", value: femaleStudents, fill: "var(--color-Mujeres)" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center">Población por Género</CardTitle>
        <CardDescription className="text-center">
          Distribución de estudiantes registrados
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px] w-full"
        >
          <PieChart>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideLabel
                  nameKey="name"
                  formatter={(value) => `${value} estudiantes`}
                />
              }
            />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={50}
              outerRadius={90}
              paddingAngle={4}
              label={({ name, percent }) =>
                `${name}: ${(percent * 100).toFixed(0)}%`
              }
              labelLine={false}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
            <ChartLegend content={<ChartLegendContent nameKey="name" />} />
          </PieChart>
        </ChartContainer>
        <Separator />
        <p className="text-muted-foreground font-medium text-base">
          Total Estudiantes: {maleStudents + femaleStudents}
        </p>
      </CardContent>
    </Card>
  );
}
