import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Pagination from "@/components/Pagination";
import PieChartCard from "./PieChartCard";
import EmotionChartCard from "./EmotionChartCard";
import { motion } from "framer-motion";
import { Users, UserRound, Smile, type LucideIcon } from "lucide-react";
import { getAllStudents, Student } from "@/services/getAllStudents";
import { getAllEmotions, EmotionResponse } from "@/services/getEmotions";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function DashboardTab() {
  const [students, setStudents] = useState<Student[]>([]);
  const [emotions, setEmotions] = useState<EmotionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Reducir el número de estudiantes por página

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentsData, emotionsData] = await Promise.all([
          getAllStudents(),
          getAllEmotions(),
        ]);

        const studentsWithEmotions = studentsData.map((student) => {
          const studentEmotions = emotionsData
            .filter((emotion) => emotion.id_usuario === student.id)
            .sort((a, b) => b.id - a.id);

          const dominantEmotion =
            studentEmotions.length > 0
              ? studentEmotions[0].dominant_emotions
              : "Neutral";

          return { ...student, dominantEmotion };
        });

        setStudents(studentsWithEmotions);
        setEmotions(emotionsData);
      } catch (error) {
        console.error("Error al obtener los datos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const totalStudents = students.length;
  const maleStudents = students.filter(
    (s) => s.sexo === "masculino" || s.sexo === "M",
  ).length;
  const femaleStudents = totalStudents - maleStudents;

  const emotionCounts = emotions.reduce(
    (acc, emotion) => {
      acc[emotion.dominant_emotions] =
        (acc[emotion.dominant_emotions] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const totalEmotionCount = Object.values(emotionCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

  const mostRelevantEmotion = Object.entries(emotionCounts).reduce(
    (max, current) => (current[1] > max[1] ? current : max),
    ["Neutral", 0],
  )[0];

  const emotionData = Object.entries(emotionCounts).map(([emotion, value]) => ({
    emotion,
    value: parseFloat(((value / totalEmotionCount) * 100).toFixed(2)),
  }));

  const indexOfLastStudent = currentPage * itemsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - itemsPerPage;
  const currentStudents = students.slice(
    indexOfFirstStudent,
    indexOfLastStudent,
  );

  const totalPages = Math.ceil(students.length / itemsPerPage);

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const stats: { title: string; value: string | number; icon: LucideIcon }[] = [
    { title: "Total estudiantes", value: totalStudents, icon: Users },
    { title: "Hombres", value: maleStudents, icon: UserRound },
    { title: "Mujeres", value: femaleStudents, icon: UserRound },
    { title: "Emoción más relevante", value: mostRelevantEmotion, icon: Smile },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Resumen general */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        initial="hidden"
        animate="visible"
        transition={{ staggerChildren: 0.1 }}
      >
        {stats.map((stat, index) => (
          <motion.div key={index} variants={cardVariants}>
            <Card className="hover:shadow-md transition-shadow duration-300">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 shrink-0">
                  <stat.icon className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold tracking-tight truncate">
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Distribución */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Distribución</h2>
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: 0.1, delayChildren: 0.2 }}
        >
          <motion.div variants={cardVariants}>
            <PieChartCard
              maleStudents={maleStudents}
              femaleStudents={femaleStudents}
            />
          </motion.div>
          <motion.div variants={cardVariants}>
            <EmotionChartCard data={emotionData} />
          </motion.div>
        </motion.div>
      </div>

      {/* Detalle por estudiante */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Reporte de emociones por estudiante</CardTitle>
            <CardDescription>
              Emoción dominante detectada en el último examen de cada estudiante
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentStudents.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No hay estudiantes registrados todavía.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {currentStudents.map((student) => (
                  <li
                    key={student.id}
                    className="flex items-center justify-between gap-3 py-3 px-2 rounded-md transition-colors duration-200 hover:bg-accent"
                  >
                    <span className="font-medium truncate">
                      {student.nombre} {student.apellido}
                    </span>
                    <Badge variant="secondary" className="shrink-0 capitalize">
                      {student.dominantEmotion || "Neutral"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
            {totalPages > 1 && (
              <div className="mt-4">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
