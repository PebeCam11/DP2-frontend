import { useEditor } from "@craftjs/core";
import { forwardRef, useImperativeHandle } from "react"

export const GetJsonComponent = forwardRef((props, ref: any) => {
  const { query } = useEditor();

  useImperativeHandle(ref, () => ({
    getSerializedQuery() {
      return query.serialize();
    }
  }));

  return(<></>);
})