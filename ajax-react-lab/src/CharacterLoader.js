// src/CharacterLoader.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Row, Col, Card, Form, Button } from "react-bootstrap";

function CharacterLoader() {
    const [pokemons, setPokemons] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [filterType, setFilterType] = useState("all");
    const [loaded, setLoaded] = useState(false);

    const loadPokemons = async () => {
        setLoading(true);
        try {
            const response = await axios.get("https://pokeapi.co/api/v2/pokemon?limit=150");
            const results = response.data.results;

            const detailed = await Promise.all(
                results.map(async (pokemon) => {
                    const res = await axios.get(pokemon.url);
                    return {
                        name: res.data.name,
                        weight: res.data.weight,
                        types: res.data.types.map((t) => t.type.name),
                        image: res.data.sprites.other["official-artwork"].front_default,
                    };
                })
            );

            // Orden alfabético
            const sorted = detailed.sort((a, b) => a.name.localeCompare(b.name));
            setPokemons(sorted);
            setFiltered(sorted);
            setLoaded(true);
        } catch (error) {
            console.error("Error cargando Pokémon:", error);
        } finally {
            setLoading(false);
        }
    };

    // Filtro por nombre y tipo
    useEffect(() => {
        let result = pokemons.filter((p) =>
            p.name.toLowerCase().includes(search.toLowerCase())
        );

        if (filterType !== "all") {
            result = result.filter((p) => p.types.includes(filterType));
        }

        setFiltered(result);
    }, [search, filterType, pokemons]);

    return (
        <Container className="mt-4">
            {/* Encabezado con color */}
            <div
                className="p-3 mb-4 text-white rounded shadow-sm text-center"
                style={{ backgroundColor: "#e63946" }}
            >
                <h1 className="mb-0 fw-bold">Pokédex React</h1>
                <p className="mb-0" style={{ fontSize: "0.9rem" }}>
                    Busca, filtra y explora Pokémon con la API oficial de PokéAPI
                </p>
            </div>

            {/* Botón para cargar Pokémon */}
            {!loaded && (
                <div className="text-center mb-4">
                    <Button
                        variant="warning"
                        size="lg"
                        onClick={loadPokemons}
                        disabled={loading}
                    >
                        {loading ? "Cargando Pokémon..." : "Cargar Pokémon"}
                    </Button>
                </div>
            )}

            {loaded && (
                <>
                    <Row className="mb-3 justify-content-center">
                        <Col xs={12} md={5} className="mb-2">
                            <Form.Control
                                type="text"
                                placeholder="Buscar Pokémon..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </Col>

                        <Col xs={12} md={4}>
                            <Form.Select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                            >
                                <option value="all">Todos los tipos</option>
                                <option value="fire">🔥 Fuego</option>
                                <option value="water">💧 Agua</option>
                                <option value="grass">🌿 Planta</option>
                                <option value="electric">⚡ Eléctrico</option>
                                <option value="psychic">🌀 Psíquico</option>
                                <option value="rock">🪨 Roca</option>
                                <option value="ghost">👻 Fantasma</option>
                                <option value="ice">❄️ Hielo</option>
                                <option value="dragon">🐉 Dragón</option>
                            </Form.Select>
                        </Col>
                    </Row>

                    {loading ? (
                        <p className="text-center">Cargando Pokémon...</p>
                    ) : (
                        <Row>
                            {filtered.length > 0 ? (
                                filtered.map((pokemon, index) => (
                                    <Col key={index} xs={12} sm={6} md={4} lg={3}>
                                        <Card
                                            className="mb-4 text-center shadow-sm border-0"
                                            style={{
                                                backgroundColor: "#f8f9fa",
                                                borderRadius: "15px",
                                                transition: "transform 0.2s",
                                            }}
                                        >
                                            <Card.Img
                                                variant="top"
                                                src={pokemon.image}
                                                alt={pokemon.name}
                                                style={{
                                                    background: "#ffffff",
                                                    height: "180px",
                                                    objectFit: "contain",
                                                    padding: "10px",
                                                }}
                                            />
                                            <Card.Body>
                                                <Card.Title
                                                    className="text-capitalize"
                                                    style={{ color: "#0d6efd", fontWeight: "bold" }}
                                                >
                                                    {pokemon.name}
                                                </Card.Title>
                                                <Card.Text>
                                                    <strong>Peso:</strong> {pokemon.weight} <br />
                                                    <strong>Tipo:</strong> {pokemon.types.join(", ")}
                                                </Card.Text>
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                ))
                            ) : (
                                <p className="text-center">No se encontraron resultados.</p>
                            )}
                        </Row>
                    )}
                </>
            )}
        </Container>
    );
}

export default CharacterLoader;
