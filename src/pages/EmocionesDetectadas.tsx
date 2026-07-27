import { useEffect, useState } from "react";
import { getAllEmotions, EmotionResponse } from "@/services/getEmotions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Pagination from "@/components/Pagination";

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
    <div className="p-4">
      <h2 className="text-xl md:text-2xl font-bold text-center text-black mb-4">
        Emociones Detectadas
      </h2>

      {/* Buscador */}
      <div className="mb-4 flex justify-center items-center gap-2">
        <Input
          type="text"
          placeholder="Buscar por Código de Estudiante"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          className="w-64"
        />
        <Button onClick={handleSearch}>Buscar</Button>
      </div>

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
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p>
                <strong>Código Estudiante:</strong> {filteredEmotion.id_usuario}
              </p>
              <Badge>{filteredEmotion.dominant_emotions}</Badge>
            </div>
            <p className="mb-1">
              <strong>Detalles:</strong>
            </p>
            {renderDetails(filteredEmotion)}
          </CardContent>
        </Card>
      ) : searchId ? (
        <p className="text-center text-black">
          No se encontraron reportes para este Código de Estudiante.
        </p>
      ) : (
        // Mostrar lista y paginación si no hay búsqueda activa
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col gap-4">
            {currentEmotions.map((emotion) => (
              <li key={emotion.id}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p>
                        <strong>Código Estudiante:</strong> {"00000000"}
                        {emotion.id_usuario}
                      </p>
                      <Badge>{emotion.dominant_emotions}</Badge>
                    </div>
                    <p className="mb-1">
                      <strong>Detalles:</strong>
                    </p>
                    {renderDetails(emotion)}
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
