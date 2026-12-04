import React from "react";
import { Link } from "react-router";

const MovieCard = () => {
  return (
    <div className="border border-slate-700">
      <div className="h-[220px] w-full bg-slate-800"></div>
      <div className="p-3 flex flex-col gap-3">
        <div className="text-2xl">Movie 1</div>
        <p>
          Lorem ipsum dolor sit, amet consectetur adipisicing elit. Doloribus
          quibusdam reprehenderit impedit officiis nisi dicta exercitationem
          inventore odio id ratione?
        </p>
        <Link to="/movie/1234" className="w-full block bg-slate-800 rounded p-3 text-center hover:bg-slate-900">
          Book a ticket
        </Link>
      </div>
    </div>
  );
};

export default MovieCard;
