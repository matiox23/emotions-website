import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
// import { text } from "stream/consumers";

interface PieChartCardProps {
  maleStudents: number;
  femaleStudents: number;
}

export default function PieChartCard({
  maleStudents,
  femaleStudents,
}: PieChartCardProps) {
  const data = [
    { name: "Hombres", value: maleStudents },
    { name: "Mujeres", value: femaleStudents },
  ];

  const COLORS = ["#3b82f6", "#ec4899"]; // Azul y rosa

  return (
    <Card>
      <CardHeader className="">
        <CardTitle className="flex justify-center">
          Población por Género
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <div className="h-[320px] w-[620px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                className="text-sm font-medium "
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50} // Más pequeño para mejor balance
                outerRadius={80} // Mejor proporción para el diseño
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false} // Oculta las líneas de las etiquetas
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f9f9f9",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                }}
                formatter={(value: number) => `${value} estudiantes`}
              />
              <Legend
                align="center"
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{
                  fontSize: "14px",
                  marginTop: "10px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <hr className="my-4 w-full border-gray-300" />
        <p className="text-gray-600 font-medium text-base">
          Total Estudiantes: {maleStudents + femaleStudents}
        </p>
      </CardContent>
    </Card>
  );
}
