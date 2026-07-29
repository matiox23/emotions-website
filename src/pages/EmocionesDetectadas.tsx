import { useEffect, useState } from "react";
import { getAllEmotions, EmotionResponse } from "@/services/getEmotions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import Pagination from "@/components/Pagination";
import { motion } from "framer-motion";
import { Smile, SearchX } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0 },
};

export default function EmocionesDetectadas() {
  const [emotions, setEmotions] = useState<EmotionResponse[]>([]);
  const [filteredEmotion, setFilteredEmotion] =
    useState<EmotionResponse | null>(null);
  const [searchId, setSearchId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Estado para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    const fetchEmotions = async () => {
      try {
        const data = await getAllEmotions();
        setEmotions(data);
        setError(null);
      } catch {
        setError("Error al obtener las emociones.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmotions();
  }, []);

  // Calcular las emociones actuales para la página
  const indexOfLastEmotion = currentPage * itemsPerPage;
  const indexOfFirstEmotion = indexOfLastEmotion - itemsPerPage;
  const currentEmotions = emotions.slice(
    indexOfFirstEmotion,
    indexOfLastEmotion
  );

  const totalPages = Math.ceil(emotions.length / itemsPerPage);

  // Manejar búsqueda por ID
  const handleSearch = () => {
    const filtered = emotions
      .filter((emotion) => emotion.id_usuario.toString() === searchId)
      .sort((a, b) => b.id - a.id)[0]; // Obtener el último reporte
    setFilteredEmotion(filtered || null);
  };

  const renderDetails = (emotion: EmotionResponse) => (
    <ul className="ml-4 list-disc text-muted-foreground">
      <li>Angry: {emotion.angry.toFixed(2)}%</li>
      <li>Disgust: {emotion.disgust.toFixed(2)}%</li>
      <li>Fear: {emotion.fear.toFixed(2)}%</li>
      <li>Happy: {emotion.happy.toFixed(2)}%</li>
      <li>Neutral: {emotion.neutral.toFixed(2)}%</li>
      <li>Sad: {emotion.sad.toFixed(2)}%</li>
      <li>Surprise: {emotion.surprise.toFixed(2)}%</li>
    </ul>
  );

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="flex flex-col gap-6"
    >
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center gap-2"
      >
        <Input
          type="text"
          placeholder="Buscar por código de estudiante"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          className="sm:w-64"
        />
        <Button onClick={handleSearch}>Buscar</Button>
      </motion.div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : filteredEmotion ? (
        <motion.div variants={itemVariants}>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-mono text-xs text-muted-foreground">
                  {`ID-${String(filteredEmotion.id_usuario).padStart(6, "0")}`}
                </p>
                <Badge className="capitalize">
                  {filteredEmotion.dominant_emotions}
                </Badge>
              </div>
              <p className="mb-1 text-sm font-medium">Detalles</p>
              {renderDetails(filteredEmotion)}
            </CardContent>
          </Card>
        </motion.div>
      ) : searchId ? (
        <motion.div variants={itemVariants}>
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX />
              </EmptyMedia>
              <EmptyTitle>Sin resultados</EmptyTitle>
              <EmptyDescription>
                No se encontraron reportes para el código "{searchId}".
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </motion.div>
      ) : emotions.length === 0 ? (
        <motion.div variants={itemVariants}>
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Smile />
              </EmptyMedia>
              <EmptyTitle>Sin emociones detectadas</EmptyTitle>
              <EmptyDescription>
                Los reportes de emociones de los exámenes aparecerán aquí.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </motion.div>
      ) : (
        // Mostrar lista y paginación si no hay búsqueda activa
        <div className="flex flex-col gap-4">
          <motion.ul
            className="flex flex-col gap-4"
            variants={containerVariants}
          >
            {currentEmotions.map((emotion) => (
              <motion.li key={emotion.id} variants={itemVariants}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-mono text-xs text-muted-foreground">
                        {`ID-${String(emotion.id_usuario).padStart(6, "0")}`}
                      </p>
                      <Badge className="capitalize">
                        {emotion.dominant_emotions}
                      </Badge>
                    </div>
                    <p className="mb-1 text-sm font-medium">Detalles</p>
                    {renderDetails(emotion)}
                  </CardContent>
                </Card>
              </motion.li>
            ))}
          </motion.ul>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      )}
    </motion.div>
  );
}
