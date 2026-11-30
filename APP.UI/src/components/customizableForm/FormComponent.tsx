import { Editor, Element, Frame, useEditor } from '@craftjs/core'
import { Box, CircularProgress, Grid } from '@mui/material'
import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import { TextFieldComponent } from './formElements/TextFieldComponent'
import { SettingsPanel } from './SettingsPanel';
import { useDispatch, useSelector } from 'react-redux'
import { dismountForm, initializeForm } from '../../context/slices/formSlice';
import { Toolbox } from './Toolbox';
import { ContainerComponent } from './formElements/ContainerComponent';
import { DateComponent } from './formElements/DateComponent';
import { DropdownComponent } from './formElements/DropdownComponent';
import { LabelComponent } from './formElements/LabelComponent';
import { RichTextComponent } from './formElements/RichTextComponent';
import { CheckboxComponent } from './formElements/CheckboxComponent';
import { DividerComponent } from './formElements/DividerComponent';
import { FileComponent } from './formElements/FileComponent';
import '../../index.css';
import { GetJsonComponent } from './GetJsonComponent';
import { AssessmentComponent } from './formElements/AssessmentComponent';

interface IFormComponent {
  isDesign: boolean;
  jsonConfig: string;
  initialData?: { componente_ref: string; respuesta: string|string[]; }[];
  isReadOnly?: boolean;
  currentFormId?: number;
}

export const FormComponent = forwardRef((props: IFormComponent, ref: any) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [jsonConfig, setJsonConfig] = useState<string>(props.jsonConfig);
  const [isDesign, setIsDesign] = useState<boolean>(props.isDesign);
  const getJsonRef = useRef<any>(null);
  const { data } = useSelector((state: any) => state.form);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(initializeForm({ isDesign: isDesign, initialData: props.initialData, isReadOnly: props.isReadOnly, currentFormId: props.currentFormId }));
    setLoading(false);
  }, [dispatch]);

  useEffect(() => {
    return () => {
      dispatch(dismountForm({}));
    }
  }, [])

  useEffect(() => {
    setJsonConfig(props.jsonConfig);
    setIsDesign(props.isDesign);
  }, [props])

  useImperativeHandle(ref, () => ({
    getConfig() {
      return getJsonRef.current.getSerializedQuery();
    }
  }));

  return (
    <>
      {!loading ?
        <div>
          <Editor
            resolver={{
              TextFieldComponent,
              ContainerComponent,
              DateComponent,
              DropdownComponent,
              LabelComponent,
              RichTextComponent,
              CheckboxComponent,
              DividerComponent,
              FileComponent,
              AssessmentComponent
            }}
          >
            { isDesign && <GetJsonComponent ref={getJsonRef} />}
            { isDesign &&
              <Grid container spacing={4}>
                <Grid item xs={12} md={4}>
                  { isDesign &&
                    <Box sx={{ boxSizing: 'border-box', position: 'sticky', top: '140px' }}>
                      <Toolbox/>
                      <SettingsPanel/>
                    </Box>
                  }
                </Grid>
                <Grid className="hidescroll" item xs={12} md={8}>
                  <div style={{ boxSizing: 'border-box' }}>
                    <Frame data={ jsonConfig }>
                      <Element
                        is={ContainerComponent}
                        canvas
                      >
                      </Element>
                    </Frame>
                  </div>
                </Grid>
              </Grid>}
            { !isDesign &&
              <Grid className="hidescroll">
                <div style={{ boxSizing: 'border-box' }}>
                  <Frame data={ jsonConfig }>
                    <Element
                      is={ContainerComponent}
                      canvas
                    >
                    </Element>
                  </Frame>
                </div>
              </Grid>
            }
          </Editor>
        </div> :
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
      }
    </>
  )
});