import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || !url.includes("fragrantica.com")) {
      return NextResponse.json({ error: "URL inválida. Use uma URL do Fragrantica." }, { status: 400 });
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
        "Accept-Encoding": "gzip, deflate, br",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract name
    const name = $('h1[itemprop="name"]').first().text().trim() ||
      $("h1").first().text().trim() ||
      "";

    // Extract brand
    const brand = $('span[itemprop="brand"] a').first().text().trim() ||
      $(".brand-name").first().text().trim() ||
      $('a[href*="/designers/"]').first().text().trim() ||
      "";

    // Extract image
    const image = $('img[itemprop="image"]').first().attr("src") ||
      $(".perfume-image img").first().attr("src") ||
      $("img.lazy").first().attr("data-src") ||
      "";

    // Extract description
    const description = $('[itemprop="description"]').first().text().trim() ||
      $(".fragrance-description").first().text().trim() ||
      "";

    // Extract gender
    const genderText = $(".gender").first().text().toLowerCase() ||
      $('[class*="gender"]').first().text().toLowerCase() ||
      "";
    let gender = "unisex";
    if (genderText.includes("masculin") || genderText.includes("men") || genderText.includes("male")) {
      gender = "male";
    } else if (genderText.includes("feminim") || genderText.includes("women") || genderText.includes("female")) {
      gender = "female";
    }

    // Extract olfactory family
    const family = $(".main-accord").first().text().trim() ||
      $('[class*="accord"]').first().text().trim() ||
      "";

    // Extract notes
    const topNotes: string[] = [];
    const heartNotes: string[] = [];
    const baseNotes: string[] = [];

    // Look for note pyramids
    $(".accord-box .accord-item, [class*='pyramid'] .notes-box span, .fragrance-notes div").each((_, el) => {
      const text = $(el).text().trim();
      const parent = $(el).closest("[class*='top'], [class*='middle'], [class*='base']");
      const parentClass = parent.attr("class") || "";

      if (parentClass.includes("top")) topNotes.push(text);
      else if (parentClass.includes("middle") || parentClass.includes("heart")) heartNotes.push(text);
      else if (parentClass.includes("base")) baseNotes.push(text);
    });

    // Alternative: look for labeled sections
    $(".col-md-4").each((_, section) => {
      const heading = $(section).find("h4").text().toLowerCase();
      const notes = $(section).find("span").map((_, el) => $(el).text().trim()).get().filter(Boolean);

      if (heading.includes("top") || heading.includes("saída")) {
        topNotes.push(...notes);
      } else if (heading.includes("heart") || heading.includes("coração") || heading.includes("middle")) {
        heartNotes.push(...notes);
      } else if (heading.includes("base") || heading.includes("fundo")) {
        baseNotes.push(...notes);
      }
    });

    // Extract occasions from Fragrantica voting sections
    const occasions: string[] = [];
    $("[class*='vote-item'], [class*='occasion']").each((_, el) => {
      const text = $(el).find("span").first().text().trim();
      if (text && text.length < 50) occasions.push(text);
    });

    return NextResponse.json({
      name,
      brand,
      image_url: image,
      description,
      gender,
      family,
      top_notes: Array.from(new Set(topNotes)).slice(0, 8).filter(Boolean),
      heart_notes: Array.from(new Set(heartNotes)).slice(0, 8).filter(Boolean),
      base_notes: Array.from(new Set(baseNotes)).slice(0, 8).filter(Boolean),
      occasions: Array.from(new Set(occasions)).slice(0, 5).filter(Boolean),
    });
  } catch (error) {
    console.error("Fragrantica scraper error:", error);
    return NextResponse.json(
      { error: "Não foi possível importar. Fragrantica pode estar bloqueando o acesso." },
      { status: 500 }
    );
  }
}
