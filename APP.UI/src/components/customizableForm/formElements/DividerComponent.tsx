import { useNode } from "@craftjs/core";
import { Box } from "@mui/material";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import colorConfigs from "../../../configs/colorConfigs";

interface IDividerComponent {
  name?: string;
}

export const DividerComponent = ({ 
  name = 'Divisor'
}: IDividerComponent) => {
  const {
    connectors: { connect, drag },
    selected,
    id
  } = useNode((node) => ({
    selected: node.events.selected
  }));

  const { isDesign, data } = useSelector((state: any) => state.form);

  const dispatch = useDispatch();
  const [hovered, setHovered] = useState<boolean>(false);

  return (
    <div
      ref={(ref: any) => isDesign ? connect(drag(ref!)) : connect(ref!)}
      style={{
        padding: 10,
        marginBottom: 5,
        borderRadius: '10px',
        border: ((selected || hovered) && isDesign) ? '1px dashed gray' : 'none'
      }}
      onMouseEnter={() => { if(isDesign) setHovered(true) }}
      onMouseLeave={() => { if(isDesign) setHovered(false) }}
    >
      <Box sx={{ height: '2px', backgroundColor: colorConfigs.primary }}></Box>
    </div>
  )
}

const DividerSettings = () => {
  const {
    actions: { setProp }
  } = useNode<{ props: Record<string, any>; [x: string]: any }>((node) => ({
      ...node.data.props,
      props: node.data.props,
  }))

  return (<></>)
}

const defaultDividerComponentProps = {
  name: 'Divisor'
}

DividerComponent.craft = {
  props: defaultDividerComponentProps,
  related: {
    toolbar: DividerSettings
  }
}
