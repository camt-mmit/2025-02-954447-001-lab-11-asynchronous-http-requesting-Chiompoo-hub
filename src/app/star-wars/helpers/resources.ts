import { httpResource } from '@angular/common/http';
import { computed, effect, signal } from '@angular/core';
import { Film, Person, Planet, ResultsList } from '../types';

// --- 1. Interfaces สำหรับข้อมูลที่ดึงชื่อมาครบแล้ว (Fetched Data) ---

/** Interface สำหรับหนังที่ดึงข้อมูลตัวละครและดาวมาแล้ว */
export interface FilmFetched extends Omit<Film, 'characters' | 'planets'> {
  characters: Person[];
  planets: Planet[];
}

/** Interface สำหรับดาวเคราะห์ที่ดึงข้อมูลผู้อยู่อาศัยและหนังมาแล้ว */
export interface PlanetFetched extends Omit<Planet, 'residents' | 'films'> {
  residents: Person[];
  films: Film[];
}

// --- 2. Helper Functions สำหรับการ Fetch ---

const entryPointURL = 'https://swapi.dev/api';

export async function fetchResource<T>(
  url: string | null,
  abortSignal: AbortSignal | null = null,
): Promise<T | null> {
  if (url == null) return null;
  const res = await fetch(url, { signal: abortSignal });
  return await res.json();
}

export interface ResultsListParams {
  readonly search?: string;
  readonly page?: string;
}

// --- 3. Resources มาตรฐาน (HTTP Resources) ---

export function peopleListResource(params: () => ResultsListParams) {
  return httpResource<ResultsList<Person>>(() => ({
    url: `${entryPointURL}/people`,
    params: { ...params() },
  }));
}

export function personResource(id: () => string) {
  return httpResource<Person>(() => `${entryPointURL}/people/${id()}`);
}

export function filmsListResource(params: () => ResultsListParams) {
  return httpResource<ResultsList<Film>>(() => ({
    url: `${entryPointURL}/films`,
    params: { ...params() },
  }));
}

export function filmResource(id: () => string) {
  return httpResource<Film>(() => `${entryPointURL}/films/${id()}`);
}

export function planetsListResource(params: () => ResultsListParams) {
  return httpResource<ResultsList<Planet>>(() => ({
    url: `${entryPointURL}/planets`,
    params: { ...params() },
  }));
}

export function planetResource(id: () => string) {
  return httpResource<Planet>(() => `${entryPointURL}/planets/${id()}`);
}

// --- 4. Deep Fetch Resources (สำหรับดึงข้อมูลพร้อมชื่อ) ---

/** ดึงข้อมูลหนังพร้อมรายชื่อตัวละครและดาว */
export function filmFetchedResource(id: () => string) {
  const value = signal<FilmFetched | undefined>(undefined);
  const error = signal<unknown>(undefined);
  const isLoading = signal(true);

  effect((onCleanup) => {
    const currentId = id();
    if (!currentId) return;

    isLoading.set(true);
    error.set(undefined);
    value.set(undefined);

    const abortController = new AbortController();
    onCleanup(() => abortController.abort());

    (async () => {
      try {
        const filmUrl = `${entryPointURL}/films/${currentId}`;
        const filmRes = await fetch(filmUrl, { signal: abortController.signal });
        if (!filmRes.ok) throw new Error('Film not found');
        const film = await filmRes.json();

        const characters = await Promise.all(
          (film.characters || []).map((url: string) =>
            fetch(url, { signal: abortController.signal }).then((r) => r.json()),
          ),
        );

        const planets = await Promise.all(
          (film.planets || []).map((url: string) =>
            fetch(url, { signal: abortController.signal }).then((r) => r.json()),
          ),
        );

        value.set({ ...film, characters, planets } as FilmFetched);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        error.set(err);
      } finally {
        isLoading.set(false);
      }
    })();
  });

  const resourceObj = {
    value: value.asReadonly(),
    error: error.asReadonly(),
    isLoading: isLoading.asReadonly(),
    hasValue: computed(() => value() !== undefined),
  };

  return { ...resourceObj, asReadonly: () => resourceObj };
}

/** ดึงข้อมูลดาวเคราะห์พร้อมรายชื่อผู้อยู่อาศัยและหนัง */
export function planetFetchedResource(id: () => string) {
  const value = signal<PlanetFetched | undefined>(undefined);
  const error = signal<unknown>(undefined);
  const isLoading = signal(true);

  effect((onCleanup) => {
    const currentId = id();
    if (!currentId) return;

    isLoading.set(true);
    error.set(undefined);
    value.set(undefined);

    const abortController = new AbortController();
    onCleanup(() => abortController.abort());

    (async () => {
      try {
        const planetUrl = `${entryPointURL}/planets/${currentId}`;
        const planetRes = await fetch(planetUrl, { signal: abortController.signal });
        if (!planetRes.ok) throw new Error('Planet not found');
        const planet = await planetRes.json();

        // ดึงข้อมูล Residents (ผู้อยู่อาศัย)
        const residents = await Promise.all(
          (planet.residents || []).map((url: string) =>
            fetch(url, { signal: abortController.signal }).then((r) => r.json()),
          ),
        );

        // ดึงข้อมูล Films (หนังที่ปรากฏ)
        const films = await Promise.all(
          (planet.films || []).map((url: string) =>
            fetch(url, { signal: abortController.signal }).then((r) => r.json()),
          ),
        );

        value.set({ ...planet, residents, films } as PlanetFetched);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        error.set(err);
      } finally {
        isLoading.set(false);
      }
    })();
  });

  const resourceObj = {
    value: value.asReadonly(),
    error: error.asReadonly(),
    isLoading: isLoading.asReadonly(),
    hasValue: computed(() => value() !== undefined),
  };

  return { ...resourceObj, asReadonly: () => resourceObj };
}
