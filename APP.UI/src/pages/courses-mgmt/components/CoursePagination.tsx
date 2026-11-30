import * as React from "react";
import Pagination from "@mui/material/Pagination";
import TablePagination from "@mui/material/TablePagination";
import Stack from "@mui/material/Stack";

interface Props {
  cant: number | undefined;
  page: number;
  changePage: (value:number)=>void;
}

export default function CombinedPagination({ cant, page, changePage }: Props) {
  const documentosPorPagina = 5;
  const totalDocumentos = cant || 0;

  const totalPaginas = Math.ceil(totalDocumentos / documentosPorPagina);

  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    changePage(newPage);
  };

  return (
    <Stack spacing={2}>
      <Pagination
      count={totalPaginas}
      page={page}
      onChange={handlePageChange}
      showFirstButton
      showLastButton
      />
    </Stack>
  );
}
