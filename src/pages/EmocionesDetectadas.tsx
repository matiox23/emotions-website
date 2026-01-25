import { useEffect, useState } from "react";
import { getAllEmotions, EmotionResponse } from "@/services/getEmotions";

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
      } catch (err) {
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

  // Manejar el cambio de página
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Manejar búsqueda por ID
  const handleSearch = () => {
    const filtered = emotions
      .filter((emotion) => emotion.id_usuario.toString() === searchId)
      .sort((a, b) => b.id - a.id)[0]; // Obtener el último reporte
    setFilteredEmotion(filtered || null);
  };

  return (
    <div className="p-4">
      <h2 className="text-xl md:text-2xl font-bold text-center text-black mb-4">
        Emociones Detectadas
      </h2>

      {/* Buscador */}
      <div className="mb-4 flex justify-center items-center">
        <input
          type="text"
          placeholder="Buscar por Código de Estudiante"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          className="p-2 border rounded-md shadow-sm w-64"
        />
        <button
          onClick={handleSearch}
          className="ml-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Buscar
        </button>
      </div>

      {isLoading ? (
        <p className="text-center text-gray-500">Cargando emociones...</p>
      ) : error ? (
        <p className="text-center text-red-500">{error}</p>
      ) : filteredEmotion ? (
        // Mostrar el resultado filtrado
        <div className="p-4 border rounded shadow-md bg-white text-black mb-6">
          <p>
            <strong>Código Estudiante:</strong> {filteredEmotion.id_usuario}
          </p>
          <p>
            <strong>Emoción Dominante:</strong>{" "}
            {filteredEmotion.dominant_emotions}
          </p>
          <p>
            <strong>Detalles:</strong>
          </p>
          <ul className="ml-4 list-disc text-gray-700">
            <li>Angry: {filteredEmotion.angry.toFixed(2)}%</li>
            <li>Disgust: {filteredEmotion.disgust.toFixed(2)}%</li>
            <li>Fear: {filteredEmotion.fear.toFixed(2)}%</li>
            <li>Happy: {filteredEmotion.happy.toFixed(2)}%</li>
            <li>Neutral: {filteredEmotion.neutral.toFixed(2)}%</li>
            <li>Sad: {filteredEmotion.sad.toFixed(2)}%</li>
            <li>Surprise: {filteredEmotion.surprise.toFixed(2)}%</li>
          </ul>
        </div>
      ) : searchId ? (
        <p className="text-center text-black">
          No se encontraron reportes para este Código de Estudiante.
        </p>
      ) : (
        // Mostrar lista y paginación si no hay búsqueda activa
        <>
          <ul className="space-y-4">
            {currentEmotions.map((emotion) => (
              <li
                key={emotion.id}
                className="p-4 border rounded shadow-md bg-white text-black"
              >
                <p>
                  <strong>Código Estudiante:</strong> {"00000000"}
                  {emotion.id_usuario}
                </p>
                <p>
                  <strong>Emoción Dominante:</strong>{" "}
                  {emotion.dominant_emotions}
                </p>
                <p>
                  <strong>Detalles:</strong>
                </p>
                <ul className="ml-4 list-disc text-gray-700">
                  <li>Angry: {emotion.angry.toFixed(2)}%</li>
                  <li>Disgust: {emotion.disgust.toFixed(2)}%</li>
                  <li>Fear: {emotion.fear.toFixed(2)}%</li>
                  <li>Happy: {emotion.happy.toFixed(2)}%</li>
                  <li>Neutral: {emotion.neutral.toFixed(2)}%</li>
                  <li>Sad: {emotion.sad.toFixed(2)}%</li>
                  <li>Surprise: {emotion.surprise.toFixed(2)}%</li>
                </ul>
              </li>
            ))}
          </ul>

          {/* Controles de paginación */}
          <div className="flex justify-between items-center mt-4">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-md text-sm ${
                currentPage === 1
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              Anterior
            </button>
            <p className="text-gray-600">
              Página {currentPage} de {totalPages}
            </p>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-md text-sm ${
                currentPage === totalPages
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              Siguiente
            </button>
          </div>
        </>
      )}
    </div>
  );
}
