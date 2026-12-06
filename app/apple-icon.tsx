import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 38,
          background: "linear-gradient(135deg, #60A5FA 0%, #3882F6 55%, #2563EB 100%)",
        }}
      >
        <svg
          width="124"
          height="124"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18.9 7.55C19.6 7.2 20.4 7.2 21.1 7.55L35.8 14.9C36.7 15.35 36.7 16.25 35.8 16.7L21.1 24.05C20.4 24.4 19.6 24.4 18.9 24.05L4.2 16.7C3.3 16.25 3.3 15.35 4.2 14.9L18.9 7.55Z"
            fill="#FFFFFF"
          />
          <path
            d="M10.5 21.6L20 26.35L29.5 21.6V28.6C29.5 31.6 25.25 34 20 34C14.75 34 10.5 31.6 10.5 28.6V21.6Z"
            fill="#DBEAFE"
          />
          <path
            d="M33.5 17.6V26.4"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M33.5 25.3C34.8 25.3 35.6 27.5 35.6 29.7C35.6 30.7 34.7 31.4 33.5 31.4C32.3 31.4 31.4 30.7 31.4 29.7C31.4 27.5 32.2 25.3 33.5 25.3Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
