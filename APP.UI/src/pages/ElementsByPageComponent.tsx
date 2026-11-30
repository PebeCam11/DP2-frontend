import { Box, Button, ButtonGroup, Typography } from "@mui/material"
import { useEffect, useState } from "react";
import { InterfaceData } from "../context/slices/interfaceSlice";
import { useSelector } from "react-redux";

interface IElementsByPageComponent {
  byPageList: number[];
  currentByPage: number;
  handleChangeByPage: (by: number) => void;
}

export const ElementsByPageComponent = ({ byPageList, currentByPage, handleChangeByPage }: IElementsByPageComponent) => {
  const [ byPage, setByPage ] = useState<number>(byPageList[0]);

  const { loading }: InterfaceData = useSelector((state: any) => state.interface);

  useEffect(() => {
    setByPage(currentByPage);
  }, [currentByPage])

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'end' }}>
      <Typography>Elementos por página: </Typography>
      <ButtonGroup aria-label="outlined primary button group">
        {byPageList.map((bp: number, index: number) => {
          return (
            <Button key={index} variant={ byPage == bp ? 'contained' : 'outlined' } onClick={() => { if(byPage != bp && !loading) handleChangeByPage(bp) }}>{bp}</Button>
          )
        })}
      </ButtonGroup>
    </Box> 
  )
}