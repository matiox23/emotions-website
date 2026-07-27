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
    (s) => s.sexo === "masculino" || s.sexo === "M"
  ).length;
  const femaleStudents = totalStudents - maleStudents;

  const emotionCounts = emotions.reduce((acc, emotion) => {
    acc[emotion.dominant_emotions] = (acc[emotion.dominant_emotions] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalEmotionCount = Object.values(emotionCounts).reduce(
    (sum, count) => sum + count,
    0
  );

  const mostRelevantEmotion = Object.entries(emotionCounts).reduce(
    (max, current) => (current[1] > max[1] ? current : max),
    ["Neutral", 0]
  )[0];

  const emotionData = Object.entries(emotionCounts).map(([emotion, value]) => ({
    emotion,
    value: parseFloat(((value / totalEmotionCount) * 100).toFixed(2)),
  }));

  const indexOfLastStudent = currentPage * itemsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - itemsPerPage;
  const currentStudents = students.slice(
    indexOfFirstStudent,
    indexOfLastStudent
  );

  const totalPages = Math.ceil(students.length / itemsPerPage);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
      initial="hidden"
      animate="visible"
      transition={{ staggerChildren: 0.1 }}
    >
      {(
        [
          { title: "Total estudiantes", value: totalStudents, icon: Users },
          { title: "Hombres", value: maleStudents, icon: UserRound },
          { title: "Mujeres", value: femaleStudents, icon: UserRound },
          {
            title: "Emoción más relevante",
            value: mostRelevantEmotion,
            icon: Smile,
          },
        ] satisfies { title: string; value: string | number; icon: LucideIcon }[]
      ).map((stat, index) => (
        <motion.div key={index} variants={cardVariants}>
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                <stat.icon className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight">
                {stat.value}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}

      <motion.div variants={cardVariants}>
        <PieChartCard
          maleStudents={maleStudents}
          femaleStudents={femaleStudents}
        />
      </motion.div>

      <motion.div variants={cardVariants}>
        <EmotionChartCard data={emotionData} />
      </motion.div>

      <motion.div variants={cardVariants} className="col-span-1 lg:col-span-2">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle>Reporte de Emociones por Estudiante</CardTitle>
            <CardDescription>
              Emoción dominante detectada en el último examen de cada
              estudiante
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {currentStudents.map((student) => (
                <motion.li
                  key={student.id}
                  whileHover={{ scale: 1.05 }}
                  className="flex justify-between p-2 rounded-md transition-colors duration-300 hover:bg-accent"
                >
                  <span className="font-medium">
                    {student.nombre} {student.apellido}
                  </span>
                  <Badge variant="secondary">
                    {student.dominantEmotion || "Neutral"}
                  </Badge>
                </motion.li>
              ))}
            </ul>
            <div className="mt-4">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
