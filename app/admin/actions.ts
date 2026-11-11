"use server";

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/components/admin/ActionForm";
import { checkAdminCode, endSession, requireAdmin, setAdminCode, startSession } from "@/lib/auth";
import { CATEGORIES, VIEWS } from "@/lib/content";
import { db } from "@/lib/db";
import { deleteImage, hasFile, saveImage } from "@/lib/uploads";

// ---------------------------------------------------------------- utilità

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const num = (fd: FormData, key: string) => {
  const v = str(fd, key);
  return v === "" ? null : Number(v);
};
const bool = (fd: FormData, key: string) => (fd.get(key) === "on" ? 1 : 0);
const ok = (msg = "Salvato ✓"): ActionResult => ({ ok: true, msg });
const fail = (msg: string): ActionResult => ({ ok: false, msg });

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

/** Esegue l'operazione dopo aver verificato l'accesso, trasformando gli errori in un messaggio. */
async function guarded(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  await requireAdmin();
  try {
    const res = await fn();
    refresh();
    return res;
  } catch (e) {
    console.error(e);
    return fail(e instanceof Error ? e.message : "Errore imprevisto");
  }
}

// ---------------------------------------------------------------- accesso

export async function login(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const code = str(fd, "code");
  if (!code || !(await checkAdminCode(code))) {
    await new Promise((r) => setTimeout(r, 800)); // rallenta i tentativi a raffica
    return fail("Codice errato");
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function changeCode(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const current = str(fd, "current");
    const next = str(fd, "next");
    if (!(await checkAdminCode(current))) return fail("Il codice attuale non è corretto");
    if (next.length < 6) return fail("Il nuovo codice deve avere almeno 6 caratteri");
    if (next !== str(fd, "confirm")) return fail("I due nuovi codici non coincidono");
    await setAdminCode(next);
    return ok("Codice aggiornato ✓");
  });
}

// ---------------------------------------------------------------- prima / dopo

const view = (fd: FormData) => {
  const v = str(fd, "view");
  if (!VIEWS.includes(v as never)) throw new Error("Vista non valida");
  return v;
};

export async function createResult(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const label = str(fd, "label");
    const pre = fd.get("pre");
    const post = fd.get("post");
    if (!label) return fail("Inserisci un nome (es. Cliente G)");
    if (!hasFile(pre) || !hasFile(post)) return fail("Carica sia la foto PRIMA sia la foto DOPO");
    const v = view(fd);
    const [preUrl, postUrl] = [await saveImage(pre, "risultati"), await saveImage(post, "risultati")];
    const [res] = await db.query<ResultSetHeader>("INSERT INTO results (label, active, sort) VALUES (?, ?, ?)", [
      label,
      bool(fd, "active"),
      num(fd, "sort") ?? 0,
    ]);
    await db.query("INSERT INTO result_views (result_id, view, pre_image, post_image, sort) VALUES (?, ?, ?, ?, 1)", [
      res.insertId,
      v,
      preUrl,
      postUrl,
    ]);
    return ok("Trasformazione aggiunta ✓");
  });
}

export async function updateResult(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const label = str(fd, "label");
    if (!label) return fail("Il nome non può essere vuoto");
    await db.query("UPDATE results SET label = ?, active = ?, sort = ? WHERE id = ?", [
      label,
      bool(fd, "active"),
      num(fd, "sort") ?? 0,
      num(fd, "id"),
    ]);
    return ok();
  });
}

export async function deleteResult(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const id = num(fd, "id");
    const [views] = await db.query<RowDataPacket[]>("SELECT pre_image, post_image FROM result_views WHERE result_id = ?", [id]);
    await db.query("DELETE FROM results WHERE id = ?", [id]);
    for (const v of views) {
      await deleteImage(v.pre_image);
      await deleteImage(v.post_image);
    }
    return ok("Eliminato");
  });
}

export async function addView(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const pre = fd.get("pre");
    const post = fd.get("post");
    if (!hasFile(pre) || !hasFile(post)) return fail("Carica sia la foto PRIMA sia la foto DOPO");
    const v = view(fd);
    await db.query("INSERT INTO result_views (result_id, view, pre_image, post_image, sort) VALUES (?, ?, ?, ?, ?)", [
      num(fd, "result_id"),
      v,
      await saveImage(pre, "risultati"),
      await saveImage(post, "risultati"),
      num(fd, "sort") ?? 0,
    ]);
    return ok("Vista aggiunta ✓");
  });
}

export async function updateView(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const id = num(fd, "id");
    const [[current]] = await db.query<RowDataPacket[]>("SELECT * FROM result_views WHERE id = ?", [id]);
    if (!current) return fail("Vista non trovata");
    const pre = fd.get("pre");
    const post = fd.get("post");
    const preUrl = hasFile(pre) ? await saveImage(pre, "risultati") : current.pre_image;
    const postUrl = hasFile(post) ? await saveImage(post, "risultati") : current.post_image;
    await db.query("UPDATE result_views SET view = ?, sort = ?, pre_image = ?, post_image = ? WHERE id = ?", [
      view(fd),
      num(fd, "sort") ?? 0,
      preUrl,
      postUrl,
      id,
    ]);
    if (preUrl !== current.pre_image) await deleteImage(current.pre_image);
    if (postUrl !== current.post_image) await deleteImage(current.post_image);
    return ok();
  });
}

export async function deleteView(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const id = num(fd, "id");
    const [[current]] = await db.query<RowDataPacket[]>("SELECT * FROM result_views WHERE id = ?", [id]);
    if (!current) return fail("Vista non trovata");
    await db.query("DELETE FROM result_views WHERE id = ?", [id]);
    await deleteImage(current.pre_image);
    await deleteImage(current.post_image);
    return ok("Vista eliminata");
  });
}

// ---------------------------------------------------------------- recensioni

export async function saveReview(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const id = num(fd, "id");
    const name = str(fd, "name");
    const text = str(fd, "text");
    const stars = Math.min(5, Math.max(1, num(fd, "stars") ?? 5));
    if (!name || !text) return fail("Nome e testo sono obbligatori");

    let photo: string | null = null;
    let oldPhoto: string | null = null;
    if (id) {
      const [[current]] = await db.query<RowDataPacket[]>("SELECT photo FROM reviews WHERE id = ?", [id]);
      photo = current?.photo ?? null;
    }
    const file = fd.get("photo");
    if (hasFile(file)) {
      oldPhoto = photo;
      photo = await saveImage(file, "recensioni");
    } else if (bool(fd, "remove_photo")) {
      oldPhoto = photo;
      photo = null;
    }

    const values = [name, text, stars, str(fd, "date") || null, photo, bool(fd, "active"), num(fd, "sort") ?? 0];
    if (id) {
      await db.query(
        "UPDATE reviews SET name = ?, text = ?, stars = ?, review_date = ?, photo = ?, active = ?, sort = ? WHERE id = ?",
        [...values, id],
      );
    } else {
      await db.query("INSERT INTO reviews (name, text, stars, review_date, photo, active, sort) VALUES (?, ?, ?, ?, ?, ?, ?)", values);
    }
    if (oldPhoto) await deleteImage(oldPhoto);
    return ok(id ? "Salvato ✓" : "Recensione aggiunta ✓");
  });
}

export async function deleteReview(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const id = num(fd, "id");
    const [[current]] = await db.query<RowDataPacket[]>("SELECT photo FROM reviews WHERE id = ?", [id]);
    await db.query("DELETE FROM reviews WHERE id = ?", [id]);
    await deleteImage(current?.photo);
    return ok("Eliminata");
  });
}

// ---------------------------------------------------------------- pacchetti

export async function savePlan(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const id = num(fd, "id");
    const category = str(fd, "category");
    const name = str(fd, "name");
    const price = num(fd, "price");
    const features = str(fd, "features")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .join("\n");
    if (!CATEGORIES.includes(category as never)) return fail("Categoria non valida");
    if (!name || price === null || Number.isNaN(price)) return fail("Nome e prezzo sono obbligatori");
    if (!features) return fail("Inserisci almeno una voce (una per riga)");

    const frequency = category === "coaching" ? null : num(fd, "frequency");
    const message =
      str(fd, "message") || `Ciao Rosario! Sono interessato al pacchetto ${name} (${price}€).`;
    const values = [
      category,
      frequency,
      name,
      price,
      str(fd, "unit"),
      str(fd, "note") || null,
      num(fd, "savings") || null,
      bool(fd, "featured"),
      features,
      message,
      bool(fd, "active"),
      num(fd, "sort") ?? 0,
    ];
    if (id) {
      await db.query(
        "UPDATE plans SET category = ?, frequency = ?, name = ?, price = ?, unit = ?, note = ?, savings = ?, featured = ?, features = ?, message = ?, active = ?, sort = ? WHERE id = ?",
        [...values, id],
      );
    } else {
      await db.query(
        "INSERT INTO plans (category, frequency, name, price, unit, note, savings, featured, features, message, active, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        values,
      );
    }
    return ok(id ? "Salvato ✓" : "Pacchetto aggiunto ✓");
  });
}

export async function deletePlan(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    await db.query("DELETE FROM plans WHERE id = ?", [num(fd, "id")]);
    return ok("Eliminato");
  });
}

// ---------------------------------------------------------------- attestati

export async function saveCertification(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const id = num(fd, "id");
    const title = str(fd, "title");
    const issuer = str(fd, "issuer");
    if (!title || !issuer) return fail("Titolo ed ente sono obbligatori");

    let image: string | null = null;
    let oldImage: string | null = null;
    if (id) {
      const [[current]] = await db.query<RowDataPacket[]>("SELECT image FROM certifications WHERE id = ?", [id]);
      image = current?.image ?? null;
    }
    const file = fd.get("image");
    if (hasFile(file)) {
      oldImage = image;
      image = await saveImage(file, "attestati");
    } else if (bool(fd, "remove_image")) {
      oldImage = image;
      image = null;
    }

    const values = [title, issuer, str(fd, "year"), image, bool(fd, "active"), num(fd, "sort") ?? 0];
    if (id) {
      await db.query("UPDATE certifications SET title = ?, issuer = ?, year = ?, image = ?, active = ?, sort = ? WHERE id = ?", [
        ...values,
        id,
      ]);
    } else {
      await db.query("INSERT INTO certifications (title, issuer, year, image, active, sort) VALUES (?, ?, ?, ?, ?, ?)", values);
    }
    if (oldImage) await deleteImage(oldImage);
    return ok(id ? "Salvato ✓" : "Attestato aggiunto ✓");
  });
}

export async function deleteCertification(_: ActionResult, fd: FormData) {
  return guarded(async () => {
    const id = num(fd, "id");
    const [[current]] = await db.query<RowDataPacket[]>("SELECT image FROM certifications WHERE id = ?", [id]);
    await db.query("DELETE FROM certifications WHERE id = ?", [id]);
    await deleteImage(current?.image);
    return ok("Eliminato");
  });
}
