# DP2-frontend

> Proyecto académico desarrollado en equipo para el curso **Desarrollo de Programas 2** (Ingeniería Informática, PUCP).
> Front-end en React + TypeScript (Vite, Material UI, Redux Toolkit, CraftJS) con login mediante Google OAuth.
>
> Para ejecutarlo, copia `APP.UI/.env.example` como `APP.UI/.env` y completa tus credenciales de Google OAuth.
Recordar hacer npm install y luego npm run dev para probar en http://localhost:5173
## Dependencias
1. Vite
2. React-Router-Dom
3. Axios
4. Material UI
5. React-Icons
6. React-Toast
7. React-Select
8. Material UI Data Grid
9. React-Redux
10. Redux Toolkit
11. CraftJS
## Forma de trabajo
Se hará uso de páginas enteras reutilizables, aparte de los componentes que deben tener esta naturaleza. Se identificaron 3 tipos de plantillas reutilizables hasta el momento: Listados tipo Paideia, listados tipo tabla (Para la gestión de datos maestros) y páginas de subida de archivos. Para aquellos componentes que tengan funcionalidades muy específicas como la página de selección de horarios según disponibilidad, formulario de ficha de inscripción, etc., no se considerará esta metodología. Hasta el momento se avanzó con el segundo tipo de plantilla:
### Componentes reutilizables
Los archivos ObjectPage.tsx y ObjectForm.tsx contienen el código base para el armado de las páginas de listados tipo tabla. Se está considerando un panel para la creación y edición de registros. OJO: Se está usando por el momento un API dummy para pruebas por lo que las creaciones o ediciones no funcionarán.
Por otro lado, la forma en la que se construyeron estos archivos y el App.tsx permite que se puedan crear nuevas páginas solo añadiendo un objeto de Javascript dentro de la carpeta de types.
A continuación se se hará una explicación del archivo types.ts y finalmente cómo crear una página. OJO: Quedan pendientes funcionalidad de filtrado, páginación, responsiveness, inputs de fecha, entre otros.
### Configuración de la segunda plantilla
Al definir una entidad en la BD, también se definen las columnas, o campos, por lo que en este caso se usará un enum para los tipos de campo. Si vamos al archivo types.ts, se verá que se cuentan por el momento con 4: Text (Textos), Multiline (Textos de varias líneas), SingleChoice (Dropdowns de selección única) y Number (Valores numéricos). Se piensa próximamente agregar campos tipo toggle (Booleanos) y fecha y en caso hayan cosas muy específicas es probable que se deban crear componentes propios.
```
export enum FieldType {
  Text = 'text',
  Multiline = 'multiline',
  SingleChoice = 'singleChoice',
  Number = 'number'
}
```
Luego de definir estos tipos, se creó un type llamado IField, el cual contiene todos los atributos que permitan configurar un campo de la entidad en la página. 
Estos son los siguientes:
```
export type IField = {
  name: string;
  id: boolean;
  show: boolean;
  headerName: string;
  minWidth: number;

  form: boolean;
  label: string;
  type: FieldType;
  required: boolean;

  validation?: (value: any) => string;
  
  optionsConfig?: {
    options?:  { label: string; value: string }[];
    getOptions: () => Promise<AxiosResponse<any, any>>;
    optionsName: string;
    optionsText: string;
  }
}
```
Name: Nombre del campo\
Id: Es de tipo Id?\
Show: Se debe mostrar en la tabla?\
HeaderName: Nombre en el encabezado de la tabla\
MinWidth: Ancho de la columna en la tabla\
Form: Se debe mostrar en el formulario?\
Label: Texto encima del input del campo en el formulario\
Type: Tipo de campo\
Required: Es requerido?\
Validation: En caso se quieran agregar validaciones personalizadas\
OptionsConfig: Contiene atributos para los campos tipo SingleChoice, en otras palabras, aquellos que requieren hacer una llamada a la API para buscar la información con la que llenar el dropdown o combobox.\
Options: Opciones del dropdown\
GetOptions: Servicio al API para obtener las opciones\
OptionsName: Nombre del campo para buscar en la respuesta del servicio (Esto dependerá como hagan los de back)\
OptionsText: Campo de la entidad de las que se trajeron las opciones que se mostrará en el dropdown (El id correspondería al value, con lo cual se maneja por detrás, mientras que este campo corresponde a lo que se muestra visualmente en las opciones)\
#### Servicios
Se definieron también 4 servicios por el momento, un get, un create, un edit y un delete para configurar una página.
```
export type IServices = {
  get: () => Promise<AxiosResponse<any, any>>;
  create?: (object: any) => Promise<AxiosResponse<any, any>>;
  edit?: (object: any) => Promise<AxiosResponse<any, any>>;
  delete?: (id: number) => Promise<AxiosResponse<any, any>>;
}
```
#### Definición de la página
Se definió un type para la página en si, este contiene un nombre, los links del breadcrumb que tendrá en la parte superior, los campos definidos según la entidad, los servicios para que haga todas las conexiones necesarias, y finalmente un género de la entidad (En caso se quiera mostrar nueva/nuevo registro en el panel del formulario).
```
export type IPage = {
  name: string;
  links: IBreadLink[];
  fields: IField[];
  services: IServices;
  genre: 'F'|'M';
}
```
#### Ejemplo
En esta parte se construirá una página para la entidad Comment, cuya información se está sacando de esta página: dummyjson.com. Si quieren ir probando con otras entidades mientras no tenemos API pueden crear nuevos archivos con los que configurar (Pero no lo suban xd) Si quieren agregar funcionalidades nuevas en el ObjectPage.tsx o ObjectForm.tsx me avisan porque lo que sí es que hay que tener cuidado de hacer cambios en los componentes donde centralizamos todo ya que podemos chancar código sin querer.\
Ahora la explicación del ejemplo: Primero creamos un archivo comment.ts dentro de la carpeta de types en el folder src y definimos un type para la entidad, en este caso tendrá un id, un body y un post con el que se relacione este comentario:
```
export type IComment = {
    id: number;
    body: string;
    postId: number;
}
```
Luego definimos un comentario cualquiera, solo sirve para que en tiempo de ejecución se reconozca el tipo de dato que quiero 'inyectar' en la página:
```
export const InitialComment: IComment = {
    id: 0,
    body: '',
    postId: 0
}
```
Luego creamos los campos, se pueden ayudar de la info que dejé líneas arriba para ver bien qué significa cada cosa. Lo único es que el body será un tipo multiline y el postId al ser de tipo singlechoice, tiene una configuración especial para poder llamar al servicio de getPosts de la API, como se muestra.
```
const CommentFields: IField[] = [
    {
        show: false,
        id: true,
        name: 'id',
        headerName: 'Id',
        minWidth: 100,
        form: true,
        label: 'Id',
        type: FieldType.Text,
        required: false
    },
    {
        show: true,
        id: false,
        name: 'body',
        headerName: 'Body',
        minWidth: 300,
        form: true,
        label: 'Body',
        type: FieldType.Multiline,
        required: true
    },
    {
        show: true,
        id: false,
        name: 'postId',
        headerName: 'Post Id',
        minWidth: 100,
        form: true,
        label: 'Post',
        type: FieldType.SingleChoice,
        required: true,
        optionsConfig : {
            getOptions: () => {
                return axios.get(`http://dummyjson.com/posts`)
            },
            optionsName: 'posts',
            optionsText: 'title'
        }
    }
]
```
Luego configuramos en otro objeto la página en sí:
```
export const CommentPage: IPage = {
    name: 'Comments',
    links: [
      {
        name: 'Comments'
      }
    ],
    fields: CommentFields,
    services: {
      get: ObjectService.getComments
    },
    genre: 'M'
}
```
Finalmente lo colocamos en el archivo routes.ts para definir la ruta en el navegador. Agregamos un objeto más dentro del arreglo que se encuentra en el archivo. Obviamente deben hacer todos los imports correspondientes.
```
{
  name: 'Comments',
  path: '/Comments',
  page: CommentPage,
  type: InitialPost,
  inMenu: true
}
```
Y listo, con eso tienen definido en el sidebar un nuevo menú y con la plantilla de listado tipo tabla ya configurada para la entidad comentario. Esto tiene muchas ventajas ya que en caso cambien requerimientos o se necesiten nuevas cosas en el proceso, la creación de estas páginas se hará mucho más sencillo. Así también reutilizaremos un montón y nos podremos centrar en partes del sistema que realmente requieran mayor esfuerzo. En caso hayan consultas me dicen.

By: Eduardo
Un push xd
a
