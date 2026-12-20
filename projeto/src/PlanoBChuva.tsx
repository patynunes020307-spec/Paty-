import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { COR } from "./marca";
import { SANS } from "./fontes";

// Capa do carrossel "Plano B de chuva não cancela a saída dos noivos" (prévia, 20/12).
// Foto real da cerimônia (brutos/lgn/cerimonia.jpg, céu nublado). Texto direto sobre a imagem, sem caixa, sem véu.
export const CapaPlanoBChuva: React.FC = () => {
  const pet = COR.petroleo;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Img src={staticFile("brutos/lgn/cerimonia.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 230, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 150, lineHeight: 0.95, letterSpacing: 2, color: pet }}>E SE</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 186, lineHeight: 0.95, letterSpacing: 1, color: pet, marginTop: 6 }}>CHOVER?</div>
      </AbsoluteFill>
      <Img src={staticFile("marca/png/script-petroleo.png")} style={{ position: "absolute", top: 1560, left: 780, width: 210 }} />
    </AbsoluteFill>
  );
};

export const CAPA_PLANO_B_DUR = 1;
