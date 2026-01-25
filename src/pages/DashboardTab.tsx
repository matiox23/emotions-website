import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PieChartCard from "./PieChartCard";
import EmotionChartCard from "./EmotionChartCard";
import { motion } from "framer-motion";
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

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-blue-600 text-center text-2xl">
        Cargando estudiantes...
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
      {[
        { title: "Total estudiantes", value: totalStudents },
        { title: "Hombres", value: maleStudents },
        { title: "Mujeres", value: femaleStudents },
        { title: "Emoción más relevante", value: mostRelevantEmotion },
      ].map((stat, index) => (
        <motion.div key={index} variants={cardVariants}>
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <CardTitle>{stat.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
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
            <CardTitle className="flex justify-center">Reporte de Emociones por Estudiante</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {currentStudents.map((student) => (
                <motion.li
                  key={student.id}
                  whileHover={{ scale: 1.05 }}
                  className="flex justify-between p-2 rounded-md transition-colors duration-300 hover:bg-blue-50"
                >
                  <span className="font-medium">
                    {student.nombre} {student.apellido}
                  </span>
                  <span className="text-blue-600">
                    {student.dominantEmotion || "Neutral"}
                  </span>
                </motion.li>
              ))}
            </ul>
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-md ${
                  currentPage === 1
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-blue-500 text-white hover:bg-blue-600"
                }`}
              >
                Anterior
              </button>
              <p className="text-gray-600">
                Página {currentPage} de {totalPages}
              </p>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-md ${
                  currentPage === totalPages
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-blue-500 text-white hover:bg-blue-600"
                }`}
              >
                Siguiente
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
